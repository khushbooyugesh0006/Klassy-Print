import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Copy,
  Upload,
  X,
  Check,
  AlertTriangle,
  Package,
  Layers,
  Boxes,
  FileSpreadsheet,
  Sparkles,
  Image as ImageIcon,
  Save,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { extractFirebaseErrorDetails, uploadProductImageToStorage } from '../../firebase';
import { CategoryInfo, Product, ProductStatus } from '../../types';
import { compressImageFile, dataUrlToBlob, downloadCsvFile, formatINR } from '../../utils/adminHelpers';

/* =========================================================================
   1. PRODUCTS MANAGEMENT TABLE + BULK UPLOAD
   ========================================================================= */
export const AdminProductsView: React.FC<{
  globalSearch: string;
  onStartAdd: () => void;
  onStartEdit: (product: Product) => void;
}> = ({ globalSearch, onStartAdd, onStartEdit }) => {
  const {
    products,
    categories,
    duplicateProduct,
    deleteProduct,
    bulkAddProducts,
    updateProduct,
    storeSettings,
    addToast
  } = useApp();

  const [localSearch, setLocalSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [isBulkImporting, setIsBulkImporting] = useState(false);

  const effectiveQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = products.filter((p) => {
    const matchesSearch =
      !effectiveQuery ||
      p.name.toLowerCase().includes(effectiveQuery) ||
      (p.sku || '').toLowerCase().includes(effectiveQuery) ||
      p.categoryName.toLowerCase().includes(effectiveQuery) ||
      p.id.toLowerCase().includes(effectiveQuery);
    const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
    const derivedStatus: ProductStatus =
      p.status || (p.stock === 0 ? 'Out of Stock' : 'Active');
    const matchesStatus = statusFilter === 'all' || derivedStatus === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  const handleBulkFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setBulkText(text);
    e.target.value = '';
  };

  const handleBulkImport = async () => {
    const raw = bulkText.trim();
    if (!raw) {
      addToast('Paste CSV or JSON rows first.', 'error');
      return;
    }

    setIsBulkImporting(true);
    try {
      const itemsToImport: Omit<Product, 'id'>[] = [];
      if (raw.startsWith('[')) {
        const parsed = JSON.parse(raw) as Partial<Product>[];
        for (const row of parsed) {
          if (!row.name || !row.image) continue;
          const cat = categories.find((c) => c.id === row.category) || categories[0];
          itemsToImport.push({
            sku: row.sku,
            name: String(row.name),
            category: cat?.id || 'personalized-gifts',
            categoryName: row.categoryName || cat?.name || 'Personalized Gifts',
            price: Number(row.price || 299),
            originalPrice: row.originalPrice ? Number(row.originalPrice) : undefined,
            costPrice: row.costPrice ? Number(row.costPrice) : undefined,
            rating: 4.9,
            reviewCount: 0,
            description: row.description || String(row.name),
            shortDescription: row.shortDescription || String(row.name),
            image: String(row.image),
            isCustomizable: row.isCustomizable ?? true,
            isFeatured: Boolean(row.isFeatured),
            isTrending: Boolean(row.isTrending),
            isBestSeller: Boolean(row.isBestSeller),
            isNew: true,
            status: row.status || 'Active',
            stock: Number(row.stock ?? 25),
            lowStockThreshold: Number(row.lowStockThreshold ?? 10),
            tags: Array.isArray(row.tags) ? row.tags : ['custom']
          });
        }
      } else {
        const lines = raw.split(/\r?\n/).filter((l) => l.trim());
        const startIdx = lines[0]?.toLowerCase().includes('name') ? 1 : 0;
        for (let i = startIdx; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          const [name, sku, category, priceStr, originalStr, costStr, stockStr, imageUrl, desc] = cols;
          if (!name || !imageUrl) continue;
          const catObj = categories.find((c) => c.id === category || c.name.toLowerCase() === category?.toLowerCase());
          itemsToImport.push({
            name,
            sku: sku || undefined,
            category: catObj?.id || 'personalized-gifts',
            categoryName: catObj?.name || 'Personalized Gifts',
            price: Number(priceStr || 299),
            originalPrice: originalStr ? Number(originalStr) : undefined,
            costPrice: costStr ? Number(costStr) : undefined,
            stock: Number(stockStr ?? 25),
            image: imageUrl,
            description: desc || name,
            shortDescription: (desc || name).slice(0, 120),
            rating: 4.9,
            reviewCount: 0,
            isCustomizable: true,
            isNew: true,
            status: 'Active',
            lowStockThreshold: 10,
            tags: ['custom', 'klassy-print']
          });
        }
      }

      if (itemsToImport.length === 0) {
        addToast('No valid rows found (every item needs Name and Image URL).', 'error');
        return;
      }

      const count = await bulkAddProducts(itemsToImport);
      if (count > 0) {
        addToast(`Imported ${count} products permanently to Firestore!`, 'success');
        setBulkText('');
        setIsBulkOpen(false);
      }
    } catch {
      addToast('Could not parse CSV/JSON format. Download the template to verify columns.', 'error');
    } finally {
      setIsBulkImporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Products Catalog</h2>
          <p className="text-xs text-slate-500">
            Manage custom printing products synced live across customer storefront ({products.length} total)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsBulkOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Bulk Upload</span>
          </button>
          <button
            type="button"
            onClick={onStartAdd}
            className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Filters Row */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-3.5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter by product name, SKU, or category..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-[#2563EB] outline-hidden"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ProductStatus)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Draft">Draft</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-3">SKU</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Cost / MRP</th>
                <th className="py-3 px-3">Selling Price</th>
                <th className="py-3 px-3">Stock</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-slate-500">
                    <Package className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700">No products match your filter</p>
                    <p className="text-[11px] mt-1">
                      Click &ldquo;Add New Product&rdquo; to upload custom gifts to Klassy Print.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const threshold = p.lowStockThreshold ?? storeSettings.lowStockThreshold ?? 10;
                  const status: ProductStatus = p.status || (p.stock === 0 ? 'Out of Stock' : 'Active');
                  const isLow = p.stock > 0 && p.stock <= threshold;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate max-w-[210px]">{p.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-400">
                              <span className="font-mono">{p.id.slice(0, 14)}</span>
                              {p.isCustomizable && (
                                <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 font-semibold">
                                  Custom
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                        {p.sku || '—'}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{p.categoryName}</td>
                      <td className="py-3 px-3 tabular-nums text-slate-500">
                        <div>Cost: {p.costPrice !== undefined ? formatINR(p.costPrice) : '—'}</div>
                        <div className="text-[10px]">
                          MRP: {p.originalPrice ? formatINR(p.originalPrice) : '—'}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-extrabold text-slate-900 tabular-nums">
                        {formatINR(p.price)}
                      </td>
                      <td className="py-3 px-3 tabular-nums">
                        <span
                          className={`font-bold ${
                            p.stock === 0
                              ? 'text-rose-600'
                              : isLow
                              ? 'text-amber-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {p.stock} pcs
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() =>
                            void updateProduct(p.id, {
                              status: status === 'Active' ? 'Draft' : 'Active'
                            })
                          }
                          title="Click to toggle Active / Draft"
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap ${
                            status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : status === 'Draft'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {status}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onStartEdit(p)}
                            title="Edit Product"
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-[#2563EB]"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void duplicateProduct(p)}
                            title="Duplicate Product"
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          {confirmDeleteId === p.id ? (
                            <span className="inline-flex items-center gap-1 ml-1">
                              <button
                                type="button"
                                onClick={() => {
                                  void deleteProduct(p.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded bg-slate-200 text-slate-700 text-[10px] font-bold"
                              >
                                No
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              title="Delete Product"
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Upload Modal */}
      {isBulkOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-5 border border-slate-200 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-slate-900 text-base">Bulk Upload Products (CSV / JSON)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBulkOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <span className="text-slate-600">
                Columns: <code className="font-mono text-[11px]">name,sku,category,price,originalPrice,costPrice,stock,image,description</code>
              </span>
              <button
                type="button"
                onClick={() =>
                  downloadCsvFile(
                    'klassy_print_bulk_template.csv',
                    ['name', 'sku', 'category', 'price', 'originalPrice', 'costPrice', 'stock', 'image', 'description'],
                    [
                      ['Magic Heart Photo Mug', 'KYG-MUG-101', 'photo-mugs', 349, 499, 140, 30, 'https://example.com/mug.jpg', 'Color changing heat magic mug']
                    ]
                  )
                }
                className="text-[#2563EB] font-bold hover:underline"
              >
                Download CSV Template
              </button>
            </div>

            <label className="block border border-dashed border-slate-300 rounded-xl p-3 text-center cursor-pointer hover:bg-slate-50 text-xs font-semibold text-slate-700">
              <Upload className="w-4 h-4 inline mr-1.5 text-[#2563EB]" />
              Choose .csv or .json file
              <input type="file" accept=".csv,.json,.txt" onChange={(e) => void handleBulkFileUpload(e)} className="hidden" />
            </label>

            <textarea
              rows={6}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="Paste CSV lines or JSON array here..."
              className="w-full p-3 rounded-xl border border-slate-300 font-mono text-[11px] focus:border-[#2563EB] outline-hidden"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsBulkOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isBulkImporting}
                onClick={() => void handleBulkImport()}
                className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold"
              >
                {isBulkImporting ? 'Importing...' : 'Import Products'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   2. ADD / EDIT PRODUCT FULL STUDIO VIEW
   ========================================================================= */
export const AdminProductEditorView: React.FC<{
  editingProduct: Product | null;
  onDone: () => void;
}> = ({ editingProduct, onDone }) => {
  const {
    categories,
    addProduct,
    updateProduct,
    addToast,
    lastProductError,
    clearProductError
  } = useApp();

  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState(categories[0]?.id || 'photo-mugs');
  const [price, setPrice] = useState('299');
  const [originalPrice, setOriginalPrice] = useState('399');
  const [costPrice, setCostPrice] = useState('');
  const [stock, setStock] = useState('50');
  const [lowStockThreshold, setLowStockThreshold] = useState('10');
  const [status, setStatus] = useState<ProductStatus>('Active');
  const [seoTitle, setSeoTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState('custom, gift, photo-print');
  const [image, setImage] = useState('');
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [isCustomizable, setIsCustomizable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(true);
  const [isTrending, setIsTrending] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [allowImageUpload, setAllowImageUpload] = useState(true);
  const [allowText, setAllowText] = useState(true);
  const [sizesText, setSizesText] = useState('');
  const [colorsText, setColorsText] = useState('');
  const [mockupTemplate, setMockupTemplate] = useState<'mug' | 'tshirt' | 'cushion' | 'frame' | 'phone' | 'general'>('general');

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setSku(editingProduct.sku || '');
      setCategory(editingProduct.category);
      setPrice(String(editingProduct.price));
      setOriginalPrice(editingProduct.originalPrice ? String(editingProduct.originalPrice) : '');
      setCostPrice(editingProduct.costPrice !== undefined ? String(editingProduct.costPrice) : '');
      setStock(String(editingProduct.stock));
      setLowStockThreshold(String(editingProduct.lowStockThreshold ?? 10));
      setStatus(editingProduct.status || 'Active');
      setSeoTitle(editingProduct.seoTitle || '');
      setShortDescription(editingProduct.shortDescription || '');
      setDescription(editingProduct.description || '');
      setTagsText((editingProduct.tags || []).join(', '));
      setImage(editingProduct.image);
      setAdditionalImages(editingProduct.additionalImages || []);
      setIsCustomizable(editingProduct.isCustomizable);
      setIsFeatured(Boolean(editingProduct.isFeatured));
      setIsTrending(Boolean(editingProduct.isTrending));
      setIsBestSeller(Boolean(editingProduct.isBestSeller));
      setIsNew(Boolean(editingProduct.isNew));
      setAllowImageUpload(editingProduct.customizationOptions?.allowImageUpload ?? true);
      setAllowText(editingProduct.customizationOptions?.allowText ?? true);
      setSizesText((editingProduct.customizationOptions?.sizes || []).join(', '));
      setColorsText((editingProduct.customizationOptions?.colors || []).join(', '));
      setMockupTemplate(editingProduct.customizationOptions?.mockupTemplate || 'general');
    } else {
      setName('');
      setSku(`KYG-${Math.floor(1000 + Math.random() * 9000)}`);
      setCategory(categories[0]?.id || 'photo-mugs');
      setPrice('299');
      setOriginalPrice('399');
      setCostPrice('');
      setStock('50');
      setLowStockThreshold('10');
      setStatus('Active');
      setSeoTitle('');
      setShortDescription('');
      setDescription('');
      setTagsText('custom, gift, photo-print');
      setImage('');
      setAdditionalImages([]);
      setIsCustomizable(true);
      setIsFeatured(true);
      setIsTrending(false);
      setIsBestSeller(false);
      setIsNew(true);
      setAllowImageUpload(true);
      setAllowText(true);
      setSizesText('');
      setColorsText('');
      setMockupTemplate('general');
    }
    setUploadError(null);
    clearProductError();
  }, [editingProduct, clearProductError]);

  const processAndUploadImage = async (
    file: File,
    maxDim: number,
    quality: number,
    maxChars: number
  ): Promise<{ url: string; viaStorage: boolean }> => {
    if (!file.type.startsWith('image/')) {
      throw new Error(`Unsupported file "${file.name}". Please choose a JPG, PNG, or WebP image.`);
    }
    const compressedDataUrl = await compressImageFile(file, maxDim, quality, maxChars);
    try {
      const blob = await dataUrlToBlob(compressedDataUrl);
      const storageUrl = await uploadProductImageToStorage(blob, file.name);
      return { url: storageUrl, viaStorage: true };
    } catch (storageErr) {
      const details = extractFirebaseErrorDetails(storageErr);
      console.warn(
        '[Klassy Print Image Upload] Firebase Storage upload unavailable, using compressed image fallback:',
        details
      );
      return { url: compressedDataUrl, viaStorage: false };
    }
  };

  const handleMainImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    clearProductError();
    setIsUploadingImage(true);
    try {
      const result = await processAndUploadImage(file, 820, 0.78, 220000);
      setImage(result.url);
      addToast(
        result.viaStorage
          ? 'Main image uploaded to Firebase Storage!'
          : 'Main image compressed & attached!',
        'success'
      );
    } catch (err) {
      const details = extractFirebaseErrorDetails(err);
      console.error('[Klassy Print Image Upload Error]', details, err);
      setUploadError(`Main Image Error: ${details.userMessage}`);
      addToast(`Image upload failed: ${details.userMessage}`, 'error');
    } finally {
      setIsUploadingImage(false);
    }
    e.target.value = '';
  };

  const handleExtraImageFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 6 - additionalImages.length);
    if (files.length === 0) return;
    setUploadError(null);
    clearProductError();
    setIsUploadingImage(true);
    try {
      const results = await Promise.all(
        files.map((f) => processAndUploadImage(f, 700, 0.72, 110000))
      );
      const urls = results.map((r) => r.url);
      setAdditionalImages((prev) => [...prev, ...urls].slice(0, 6));
      addToast(`Added ${urls.length} gallery image(s).`, 'success');
    } catch (err) {
      const details = extractFirebaseErrorDetails(err);
      console.error('[Klassy Print Gallery Upload Error]', details, err);
      setUploadError(`Gallery Image Error: ${details.userMessage}`);
      addToast(`Gallery upload failed: ${details.userMessage}`, 'error');
    } finally {
      setIsUploadingImage(false);
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    clearProductError();

    if (!name.trim() || !image.trim()) {
      const msg = 'Product Name and Main Image are required.';
      setUploadError(msg);
      addToast(msg, 'error');
      return;
    }

    const selectedCat = categories.find((c) => c.id === category);
    const parsedSizes = sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedColors = colorsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: Omit<Product, 'id'> = {
      sku: sku.trim() || undefined,
      name: name.trim(),
      category,
      categoryName: selectedCat?.name || 'Personalized Gifts',
      price: Math.max(0, Number(price) || 0),
      originalPrice: originalPrice && Number(originalPrice) > 0 ? Number(originalPrice) : undefined,
      costPrice: costPrice !== '' && Number(costPrice) >= 0 ? Number(costPrice) : undefined,
      stock: Math.max(0, Math.round(Number(stock) || 0)),
      lowStockThreshold: Math.max(0, Math.round(Number(lowStockThreshold) || 10)),
      status,
      seoTitle: seoTitle.trim() || undefined,
      shortDescription: (shortDescription.trim() || description.trim() || name.trim()).slice(0, 300),
      description: (description.trim() || shortDescription.trim() || name.trim()).slice(0, 4000),
      image: image.trim(),
      additionalImages: additionalImages.length > 0 ? additionalImages : undefined,
      isCustomizable,
      isFeatured,
      isTrending,
      isBestSeller,
      isNew,
      rating: editingProduct?.rating ?? 4.9,
      reviewCount: editingProduct?.reviewCount ?? 0,
      tags: parsedTags.length > 0 ? parsedTags : ['custom'],
      customizationOptions: isCustomizable
        ? {
            allowImageUpload,
            allowText,
            allowColor: parsedColors.length > 0,
            allowSize: parsedSizes.length > 0,
            colors: parsedColors.length > 0 ? parsedColors : undefined,
            sizes: parsedSizes.length > 0 ? parsedSizes : undefined,
            maxCharacters: 60,
            mockupTemplate
          }
        : undefined
    };

    setIsSaving(true);
    const ok = editingProduct
      ? await updateProduct(editingProduct.id, payload)
      : await addProduct(payload);
    setIsSaving(false);

    if (ok) {
      onDone();
    }
  };

  const visibleError = uploadError || lastProductError;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Custom Print Product'}
          </h2>
          <p className="text-xs text-slate-500">
            Configure pricing, cost margin, stock alerts, custom print templates, and compressed gallery images
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDone}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving || isUploadingImage}
            className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            {isSaving || isUploadingImage ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {isUploadingImage
                ? 'Processing Image...'
                : isSaving
                ? 'Saving...'
                : editingProduct
                ? 'Update Product'
                : 'Publish Product'}
            </span>
          </button>
        </div>
      </div>

      {visibleError && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 flex items-start justify-between gap-3 text-xs shadow-xs"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-rose-900">Product Save / Upload Error</p>
              <p className="mt-0.5 leading-relaxed break-words">{visibleError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setUploadError(null);
              clearProductError();
            }}
            className="p-1 rounded-lg hover:bg-rose-100 text-rose-600 shrink-0"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
              Basic Details & Descriptions
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Personalized Magic Photo Mug"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#2563EB] outline-hidden"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">SKU Code</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="KYG-MUG-101"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono focus:border-[#2563EB] outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white focus:border-[#2563EB] outline-hidden font-semibold"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Visibility Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white focus:border-[#2563EB] outline-hidden font-semibold"
                >
                  <option value="Active">Active (Live)</option>
                  <option value="Draft">Draft (Hidden)</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">SEO Title</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Custom Photo Mug Rajpur Bihar"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#2563EB] outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Short Description</label>
              <input
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="11oz high-gloss ceramic mug with permanent HD sublimation print"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#2563EB] outline-hidden"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Full Description</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write material specs, print care, delivery timelines across Rajpur/Rohtas..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#2563EB] outline-hidden"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Tags (comma-separated)</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="mug, gift, birthday, couple"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#2563EB] outline-hidden"
              />
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
              Pricing, Profit Margin & Stock
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Selling Price (₹) *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">MRP (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 tabular-nums"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cost Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 tabular-nums"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Stock Qty *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Low Alert At</label>
                <input
                  type="number"
                  min={0}
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Print Customization Options */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-sm text-slate-900">Custom Printing & Variants</h3>
              <label className="inline-flex items-center gap-2 font-bold text-[#2563EB] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCustomizable}
                  onChange={(e) => setIsCustomizable(e.target.checked)}
                  className="rounded"
                />
                Enable Customer Personalization
              </label>
            </div>

            {isCustomizable && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sizes (comma-separated)</label>
                  <input
                    type="text"
                    value={sizesText}
                    onChange={(e) => setSizesText(e.target.value)}
                    placeholder="S, M, L, XL or 12x18 inch"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Colors (comma-separated)</label>
                  <input
                    type="text"
                    value={colorsText}
                    onChange={(e) => setColorsText(e.target.value)}
                    placeholder="White, Black, Red, Blue"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mockup Template</label>
                  <select
                    value={mockupTemplate}
                    onChange={(e) =>
                      setMockupTemplate(
                        e.target.value as 'mug' | 'tshirt' | 'cushion' | 'frame' | 'phone' | 'general'
                      )
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    <option value="mug">Photo Mug</option>
                    <option value="tshirt">T-Shirt</option>
                    <option value="cushion">Cushion</option>
                    <option value="frame">Photo Frame</option>
                    <option value="phone">Mobile Cover</option>
                    <option value="general">General Print Gift</option>
                  </select>
                </div>

                <div className="sm:col-span-3 flex flex-wrap gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowImageUpload}
                      onChange={(e) => setAllowImageUpload(e.target.checked)}
                    />
                    Allow Customer Photo Upload
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowText}
                      onChange={(e) => setAllowText(e.target.checked)}
                    />
                    Allow Custom Name / Message
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Images & Storefront Flags */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3 text-xs">
            <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
              Product Images
            </h3>

            {image ? (
              <div className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <img src={image} alt="Main preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImage('')}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/70 text-white hover:bg-rose-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="aspect-square rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-4 text-center cursor-pointer hover:bg-slate-50">
                <ImageIcon className="w-8 h-8 text-slate-400 mb-2" />
                <span className="font-bold text-slate-700">Upload Main Image (1:1)</span>
                <span className="text-[11px] text-slate-400 mt-0.5">Auto-compressed for instant save</span>
                <input type="file" accept="image/*" onChange={(e) => void handleMainImageFile(e)} className="hidden" />
              </label>
            )}

            <div>
              <label className="font-bold text-slate-700 block mb-1">Or Paste Main Image URL</label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-[11px]"
              />
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-slate-700">Gallery Images ({additionalImages.length}/6)</span>
                {additionalImages.length < 6 && (
                  <label className="text-[#2563EB] font-bold cursor-pointer hover:underline">
                    + Add Photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => void handleExtraImageFiles(e)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              {additionalImages.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {additionalImages.map((imgUrl, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200">
                      <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setAdditionalImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1 right-1 p-0.5 rounded bg-slate-900/75 text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-2.5 text-xs">
            <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
              Storefront Placement
            </h3>
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-semibold text-slate-700">Featured Product</span>
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
            </label>
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-semibold text-slate-700">Trending Now</span>
              <input type="checkbox" checked={isTrending} onChange={(e) => setIsTrending(e.target.checked)} />
            </label>
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-semibold text-slate-700">Best Seller</span>
              <input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} />
            </label>
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-semibold text-slate-700">New Arrival Badge</span>
              <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} />
            </label>
          </div>
        </div>
      </div>
    </form>
  );
};

/* =========================================================================
   3. CATEGORIES CRUD VIEW
   ========================================================================= */
export const AdminCategoriesView: React.FC = () => {
  const { categories, products, addCategory, updateCategory, deleteCategory, addToast } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<CategoryInfo>>({
    name: '',
    hindiName: '',
    icon: '🎁',
    description: '',
    image: '',
    itemCount: 0
  });

  const openNew = () => {
    setEditingId(null);
    setForm({ name: '', hindiName: '', icon: '🎁', description: '', image: '', itemCount: 0 });
    setIsModalOpen(true);
  };

  const openEdit = (cat: CategoryInfo) => {
    setEditingId(cat.id);
    setForm(cat);
    setIsModalOpen(true);
  };

  const handleCatImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 700, 0.75, 260000);
      setForm((prev) => ({ ...prev, image: compressed }));
      addToast('Category image ready!', 'success');
    } catch (err) {
      const details = extractFirebaseErrorDetails(err);
      addToast(`Image upload failed: ${details.userMessage}`, 'error');
    }
    e.target.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) {
      addToast('Category Name is required.', 'error');
      return;
    }
    const ok = editingId
      ? await updateCategory(editingId, form)
      : await addCategory({
          name: form.name.trim(),
          hindiName: form.hindiName || '',
          icon: form.icon || '🎁',
          description: form.description || '',
          image: form.image || '',
          itemCount: Number(form.itemCount ?? 0)
        });
    if (ok) setIsModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Categories Management</h2>
          <p className="text-xs text-slate-500">
            Organize Klassy Print services ({categories.length} categories configured)
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const liveCount = products.filter((p) => p.category === cat.id).length;
          return (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex gap-3.5 items-start"
            >
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center text-2xl">
                {cat.image ? (
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{cat.icon}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm truncate">
                      {cat.icon} {cat.name}
                    </h3>
                    <p className="text-[11px] text-slate-500">{cat.hindiName}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] text-[10px] font-bold tabular-nums shrink-0">
                    {liveCount} Live
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1.5">{cat.description}</p>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#2563EB] text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    <Edit className="w-3 h-3" /> Edit
                  </button>
                  {confirmDeleteId === cat.id ? (
                    <span className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          void deleteCategory(cat.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-1 rounded bg-rose-600 text-white text-[11px] font-bold"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded bg-slate-200 text-slate-700 text-[11px] font-bold"
                      >
                        No
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(cat.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-md w-full p-5 border border-slate-200 shadow-xl space-y-3 text-xs"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-slate-900">
                {editingId ? 'Edit Category' : 'Add Category'}
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={form.name || ''}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Icon</label>
                <input
                  type="text"
                  value={form.icon || '🎁'}
                  onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-center"
                />
              </div>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Hindi Subtitle</label>
              <input
                type="text"
                value={form.hindiName || ''}
                onChange={(e) => setForm((p) => ({ ...p, hindiName: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Description</label>
              <textarea
                rows={2}
                value={form.description || ''}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={form.image || ''}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="Image URL or upload"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300"
              />
              <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold cursor-pointer">
                Upload
                <input type="file" accept="image/*" onChange={(e) => void handleCatImage(e)} className="hidden" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563EB] text-white font-bold"
              >
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   4. INVENTORY / STOCK MANAGEMENT VIEW
   ========================================================================= */
export const AdminInventoryView: React.FC = () => {
  const { products, updateProduct, storeSettings } = useApp();
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [draftStocks, setDraftStocks] = useState<Record<string, number>>({});

  const totalUnits = products.reduce((s, p) => s + p.stock, 0);
  const stockValue = products.reduce((s, p) => s + p.stock * (p.costPrice ?? p.price), 0);
  const lowItems = products.filter(
    (p) => p.stock > 0 && p.stock <= (p.lowStockThreshold ?? storeSettings.lowStockThreshold ?? 10)
  );
  const outItems = products.filter((p) => p.stock === 0);

  const visible = products.filter((p) => {
    const threshold = p.lowStockThreshold ?? storeSettings.lowStockThreshold ?? 10;
    if (filter === 'low') return p.stock > 0 && p.stock <= threshold;
    if (filter === 'out') return p.stock === 0;
    return true;
  });

  const handleStockSave = async (p: Product) => {
    const nextQty = draftStocks[p.id] ?? p.stock;
    await updateProduct(p.id, {
      stock: nextQty,
      status: nextQty === 0 ? 'Out of Stock' : p.status === 'Out of Stock' ? 'Active' : p.status
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Stock Units</span>
            <Boxes className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{totalUnits}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Inventory Valuation</span>
            <Layers className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{formatINR(stockValue)}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Low Stock Alerts</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-1 tabular-nums">{lowItems.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Out of Stock</span>
            <Sparkles className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-600 mt-1 tabular-nums">{outItems.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold">
          {(
            [
              { id: 'all', label: `All Products (${products.length})` },
              { id: 'low', label: `Low Stock (${lowItems.length})` },
              { id: 'out', label: `Out of Stock (${outItems.length})` }
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`px-3 py-1.5 rounded-xl transition-colors ${
                filter === t.id
                  ? 'bg-[#0B1739] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-3">SKU</th>
                <th className="py-3 px-3">Alert Level</th>
                <th className="py-3 px-3">Current Stock</th>
                <th className="py-3 px-4 text-right">Quick Stock Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No items in this stock filter.
                  </td>
                </tr>
              ) : (
                visible.map((p) => {
                  const threshold = p.lowStockThreshold ?? storeSettings.lowStockThreshold ?? 10;
                  const val = draftStocks[p.id] ?? p.stock;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <img src={p.image} alt={p.name} className="w-9 h-9 rounded-lg object-cover border border-slate-200" />
                          <span>{p.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-500">{p.sku || '—'}</td>
                      <td className="py-3 px-3 tabular-nums text-slate-600">≤ {threshold} pcs</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                            p.stock === 0
                              ? 'bg-rose-100 text-rose-700'
                              : p.stock <= threshold
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {p.stock === 0 ? 'Out of Stock' : p.stock <= threshold ? `Low (${p.stock})` : `${p.stock} In Stock`}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setDraftStocks((prev) => ({ ...prev, [p.id]: Math.max(0, val - 1) }))
                            }
                            className="w-7 h-7 rounded-lg border border-slate-300 font-bold hover:bg-slate-100"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={val}
                            onChange={(e) =>
                              setDraftStocks((prev) => ({
                                ...prev,
                                [p.id]: Math.max(0, Number(e.target.value) || 0)
                              }))
                            }
                            className="w-16 text-center py-1 rounded-lg border border-slate-300 font-bold tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraftStocks((prev) => ({ ...prev, [p.id]: val + 1 }))
                            }
                            className="w-7 h-7 rounded-lg border border-slate-300 font-bold hover:bg-slate-100"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleStockSave(p)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] text-white font-bold inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Save
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
