import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Upload, 
  Image as ImageIcon, 
  Type, 
  Palette, 
  Ruler, 
  ShoppingBag, 
  MessageCircle, 
  RotateCcw,
  Check,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product, CustomizationData } from '../../types';

interface Props {
  product: Product | null;
  onClose: () => void;
}

// Sample quick test photos for effortless testing in AI Studio
const QUICK_SAMPLE_PHOTOS = [
  { name: 'Couple Portrait', url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80' },
  { name: 'Family Moment', url: 'https://images.unsplash.com/photo-1542037104857-ffbb0b9155fb?auto=format&fit=crop&w=600&q=80' },
  { name: 'Celebration', url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=600&q=80' },
  { name: 'Nature Art', url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80' }
];

export const ProductCustomizerModal: React.FC<Props> = ({ product, onClose }) => {
  const { startBuyNow, openProductWhatsApp, addToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultColors = product?.customizationOptions?.colors;
  const defaultSizes = product?.customizationOptions?.sizes;

  const [uploadedImage, setUploadedImage] = useState<string>('');
  const [imageFileName, setImageFileName] = useState<string>('');
  const [customText, setCustomText] = useState<string>('Happy Memories ❤️');
  const [customerName, setCustomerName] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>(defaultColors?.[0] || 'Classic White');
  const [selectedSize, setSelectedSize] = useState<string>(defaultSizes?.[0] || 'Standard');
  const [quantity, setQuantity] = useState<number>(1);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [fontStyle, setFontStyle] = useState<'sans' | 'serif' | 'cursive'>('sans');

  useEffect(() => {
    setUploadedImage('');
    setImageFileName('');
    setCustomText('Happy Memories ❤️');
    setSelectedColor(defaultColors?.[0] || 'Classic White');
    setSelectedSize(defaultSizes?.[0] || 'Standard');
    setQuantity(1);
    setSpecialInstructions('');
    setUploadError('');
  }, [product?.id, defaultColors, defaultSizes]);

  if (!product) return null;

  const options = product.customizationOptions || {
    allowImageUpload: true,
    allowText: true,
    allowColor: true,
    allowSize: true,
    colors: ['Classic White', 'Jet Black', 'Royal Blue', 'Deep Crimson'],
    sizes: ['Standard'],
    maxCharacters: 30,
    mockupTemplate: 'mug'
  };

  // Handle file upload with validation & canvas compression for Firestore limits
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validFormats.includes(file.type)) {
      setUploadError('Invalid format. Please upload JPG, JPEG, PNG, or WEBP.');
      addToast('Please upload JPG, JPEG, PNG or WEBP format', 'error');
      return;
    }

    const maxSize = 15 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadError('File size too large. Maximum allowed size is 15MB.');
      addToast('Image size exceeds 15MB limit', 'error');
      return;
    }

    setImageFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const rawUrl = event.target?.result;
      if (typeof rawUrl !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 700;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          let compressed = canvas.toDataURL('image/jpeg', 0.78);
          if (compressed.length > 350000) {
            compressed = canvas.toDataURL('image/jpeg', 0.58);
          }
          setUploadedImage(compressed);
        } else {
          setUploadedImage(rawUrl);
        }
        addToast('Photo uploaded! Check your live preview below.', 'success');
      };
      img.onerror = () => {
        setUploadedImage(rawUrl);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSample = (url: string, name: string) => {
    setUploadedImage(url);
    setImageFileName(`Sample - ${name}`);
    setUploadError('');
    addToast(`Selected sample: ${name}`, 'info');
  };

  const resetCustomizer = () => {
    setUploadedImage('');
    setImageFileName('');
    setCustomText('Happy Memories ❤️');
    setSpecialInstructions('');
    setUploadError('');
  };

  const handleBuyNowCustom = () => {
    const customData: CustomizationData = {
      uploadedImageUrl: uploadedImage || undefined,
      uploadedImageName: imageFileName || undefined,
      customText: customText.trim() || undefined,
      selectedColor: options.allowColor ? selectedColor : undefined,
      selectedSize: options.allowSize ? selectedSize : undefined,
      specialInstructions: specialInstructions.trim() || undefined
    };

    startBuyNow(product, {
      quantity,
      selectedColor: options.allowColor ? selectedColor : undefined,
      selectedSize: options.allowSize ? selectedSize : undefined,
      customization: customData
    });

    onClose();
  };

  const handleWhatsAppInstantOrder = () => {
    const summary = [
      customerName.trim() ? `Customer: ${customerName.trim()}` : null,
      customText ? `Custom Text: "${customText}"` : null,
      selectedColor ? `Color: ${selectedColor}` : null,
      selectedSize ? `Size: ${selectedSize}` : null,
      uploadedImage ? 'Photo: Uploaded in preview' : 'Photo: Will send in WhatsApp chat',
      specialInstructions ? `Note: ${specialInstructions}` : null
    ].filter(Boolean).join(' | ');

    openProductWhatsApp(product, {
      quantity,
      selectedColor: options.allowColor ? selectedColor : undefined,
      selectedSize: options.allowSize ? selectedSize : undefined,
      customizationSummary: summary
    });
  };

  // Color mapping for mockup
  const getColorHex = (name: string): string => {
    const lower = name.toLowerCase();
    if (lower.includes('black')) return '#1e293b';
    if (lower.includes('blue')) return '#1e3a8a';
    if (lower.includes('crimson') || lower.includes('red')) return '#991b1b';
    if (lower.includes('yellow') || lower.includes('gold')) return '#b45309';
    if (lower.includes('pink')) return '#db2777';
    if (lower.includes('grey') || lower.includes('gray')) return '#64748b';
    if (lower.includes('teak') || lower.includes('walnut')) return '#78350f';
    return '#f8fafc'; // White default
  };

  const currentBgColor = getColorHex(selectedColor);
  const isDarkColor = selectedColor.toLowerCase().includes('black') || 
                      selectedColor.toLowerCase().includes('blue') || 
                      selectedColor.toLowerCase().includes('crimson') || 
                      selectedColor.toLowerCase().includes('walnut');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#0f172a] text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-[#2874f0]/20 text-sky-400">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                Customize: {product.name}
              </h3>
              <p className="text-[11px] text-slate-300">
                Live Mockup Studio • Instant Proof Preview
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Split Mockup Left, Form Controls Right */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          
          {/* LEFT: Live Interactive Mockup Visualizer */}
          <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col items-center justify-center bg-slate-50/80">
            <div className="w-full flex items-center justify-between mb-3 text-xs text-slate-500">
              <span className="font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Product Mockup
              </span>
              {(uploadedImage || customText) && (
                <button
                  onClick={resetCustomizer}
                  className="flex items-center gap-1 text-slate-500 hover:text-rose-600 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>

            {/* PRODUCT SPECIFIC INTERACTIVE MOCKUP STAGE */}
            <div className="relative w-full max-w-[320px] sm:max-w-[360px] aspect-square rounded-2xl flex items-center justify-center px-8 py-4 overflow-hidden select-none">
              
              {/* MUG MOCKUP TEMPLATE */}
              {options.mockupTemplate === 'mug' && (
                <div 
                  className="relative w-56 sm:w-64 h-48 sm:h-56 rounded-r-3xl rounded-l-md border-4 border-slate-300 shadow-2xl flex items-center justify-center transition-colors duration-300 overflow-visible"
                  style={{ backgroundColor: currentBgColor }}
                >
                  {/* Mug Handle */}
                  <div className="absolute -left-7 top-10 w-8 h-32 rounded-l-full border-[10px] border-slate-300 shadow-md pointer-events-none" />
                  
                  {/* Mug Gloss Lighting Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/15 via-transparent to-black/25 pointer-events-none z-10" />

                  {/* Mug Curved Wrap Print Zone */}
                  <div className="relative w-44 h-40 rounded-xl bg-white/95 shadow-inner border border-slate-200/80 flex flex-col items-center justify-center p-2.5 overflow-hidden text-center z-0">
                    {uploadedImage ? (
                      <img
                        src={uploadedImage}
                        alt="Customer upload"
                        className="w-full h-24 object-cover rounded-lg shadow-xs"
                      />
                    ) : (
                      <div className="w-full h-24 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400 bg-slate-50">
                        <ImageIcon className="w-6 h-6 mb-1 text-slate-300" />
                        <span className="text-[10px] font-medium">Your Photo Appears Here</span>
                      </div>
                    )}

                    {/* Custom Text on Mug */}
                    {customText && (
                      <p 
                        className={`mt-2 font-bold text-xs leading-tight tracking-wide ${
                          fontStyle === 'serif' ? 'font-serif' : fontStyle === 'cursive' ? 'italic' : 'font-sans'
                        } text-slate-900 line-clamp-2`}
                      >
                        {customText}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* T-SHIRT MOCKUP TEMPLATE */}
              {options.mockupTemplate === 'tshirt' && (
                <div 
                  className="relative w-72 h-72 rounded-2xl shadow-xl flex items-center justify-center transition-colors duration-300 border-2 border-slate-300/50"
                  style={{ backgroundColor: currentBgColor }}
                >
                  {/* Collar detail */}
                  <div className="absolute top-0 w-24 h-8 rounded-b-full bg-slate-100 border-2 border-slate-300/60" />

                  {/* Print Area on chest */}
                  <div className="relative w-44 h-48 border-2 border-dashed border-sky-400/80 bg-white/95 rounded-lg p-2 flex flex-col items-center justify-center shadow-lg text-center">
                    {uploadedImage ? (
                      <img
                        src={uploadedImage}
                        alt="Customer shirt upload"
                        className="w-full h-32 object-cover rounded shadow-xs"
                      />
                    ) : (
                      <div className="w-full h-32 border border-slate-200 rounded flex flex-col items-center justify-center text-slate-400 bg-slate-50">
                        <ImageIcon className="w-7 h-7 mb-1 text-[#2874f0]/60" />
                        <span className="text-[10px]">DTF Print Zone</span>
                      </div>
                    )}

                    {customText && (
                      <p 
                        className={`mt-1.5 font-extrabold text-xs text-slate-900 ${
                          fontStyle === 'serif' ? 'font-serif' : fontStyle === 'cursive' ? 'italic' : 'font-sans'
                        }`}
                      >
                        {customText}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* CUSHION MOCKUP TEMPLATE */}
              {options.mockupTemplate === 'cushion' && (
                <div 
                  className="relative w-64 h-64 rounded-3xl shadow-2xl flex items-center justify-center transition-colors duration-300 border-4 border-dashed border-white/60 p-4"
                  style={{ backgroundColor: currentBgColor }}
                >
                  {/* Cushion Plush Center */}
                  <div className="relative w-48 h-48 rounded-2xl bg-white shadow-xl flex flex-col items-center justify-center p-3 text-center overflow-hidden border border-slate-200">
                    {uploadedImage ? (
                      <img
                        src={uploadedImage}
                        alt="Uploaded cushion"
                        className="w-full h-32 object-cover rounded-xl shadow-xs"
                      />
                    ) : (
                      <div className="w-full h-32 border-2 border-dashed border-rose-200 bg-rose-50/50 rounded-xl flex flex-col items-center justify-center text-rose-400">
                        <ImageIcon className="w-7 h-7 mb-1" />
                        <span className="text-[10px]">Photo On Cushion</span>
                      </div>
                    )}

                    {customText && (
                      <p className="mt-2 font-bold text-xs text-slate-900 line-clamp-1">
                        {customText}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* MOBILE COVER TEMPLATE */}
              {options.mockupTemplate === 'phone' && (
                <div className="relative w-44 h-72 rounded-[36px] bg-slate-900 border-4 border-slate-700 shadow-2xl p-2.5 flex flex-col items-center justify-between overflow-hidden">
                  {/* Camera cutout */}
                  <div className="w-12 h-12 bg-black rounded-2xl border-2 border-slate-700 absolute top-3 left-3 flex items-center justify-center gap-1 z-10 shadow-md">
                    <span className="w-3 h-3 rounded-full bg-slate-800 border border-slate-600 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-slate-800 border border-slate-600 inline-block" />
                  </div>

                  {/* Full Wrap Print Cover */}
                  <div className="w-full h-full rounded-[28px] overflow-hidden relative flex flex-col justify-end p-3 bg-white">
                    {uploadedImage ? (
                      <img
                        src={uploadedImage}
                        alt="Phone case print"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-sky-100 to-blue-100 flex flex-col items-center justify-center text-slate-600 p-4 text-center">
                        <ImageIcon className="w-8 h-8 text-[#2874f0] mb-1" />
                        <span className="text-xs font-semibold">Full 3D Case Print</span>
                      </div>
                    )}

                    {customText && (
                      <div className="relative z-10 bg-black/60 backdrop-blur-xs text-white text-center py-1 px-2 rounded-lg text-xs font-bold shadow-md">
                        {customText}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PHOTO FRAME / GENERAL TEMPLATE */}
              {(options.mockupTemplate === 'frame' || options.mockupTemplate === 'general') && (
                <div 
                  className="relative w-64 h-72 rounded-lg shadow-2xl flex items-center justify-center transition-colors duration-300 p-4 border-[12px]"
                  style={{ borderColor: currentBgColor, backgroundColor: '#ffffff' }}
                >
                  {/* Photo Matting */}
                  <div className="w-full h-full border border-slate-300 bg-white p-2.5 flex flex-col items-center justify-between shadow-inner">
                    {uploadedImage ? (
                      <img
                        src={uploadedImage}
                        alt="Photo Frame print"
                        className="w-full h-44 object-cover rounded-xs shadow-xs"
                      />
                    ) : (
                      <div className="w-full h-44 bg-slate-100 border-2 border-dashed border-slate-300 rounded-xs flex flex-col items-center justify-center text-slate-400">
                        <ImageIcon className="w-8 h-8 text-slate-400 mb-1" />
                        <span className="text-[11px] font-medium">Framed Memory Print</span>
                      </div>
                    )}

                    {customText && (
                      <p className="w-full text-center font-serif text-xs font-bold text-slate-800 tracking-wide border-t border-slate-200 pt-1 mt-1 truncate">
                        {customText}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Sample Selector */}
            <div className="w-full mt-4 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-600 block mb-2">
                ⚡ Quick test with demo photos:
              </span>
              <div className="grid grid-cols-4 gap-2">
                {QUICK_SAMPLE_PHOTOS.map(sample => (
                  <button
                    key={sample.name}
                    type="button"
                    onClick={() => handleSelectSample(sample.url, sample.name)}
                    className="group relative rounded-lg overflow-hidden aspect-video border border-slate-200 hover:border-[#2874f0] transition-all text-left"
                    title={sample.name}
                  >
                    <img src={sample.url} alt={sample.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    <span className="absolute inset-x-0 bottom-0 bg-black/70 text-[9px] text-white px-1 py-0.5 truncate text-center">
                      {sample.name.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Customization Form Options */}
          <div className="lg:col-span-6 p-5 sm:p-7 space-y-4">
            
            {/* 1. Upload Photo Section */}
            {options.allowImageUpload && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-900 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-[#2874f0]" />
                    1. Upload Your Photo / Design
                  </span>
                  <span className="text-[10px] text-slate-500">JPG, PNG, WEBP &lt; 15MB</span>
                </label>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                />

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer border-2 border-dashed border-sky-300 hover:border-[#2874f0] bg-sky-50/50 hover:bg-sky-50/90 rounded-xl p-3 text-center transition-all flex items-center justify-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-sky-100 text-[#2874f0] flex items-center justify-center">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-[#0f172a]">
                      {imageFileName ? `Selected: ${imageFileName}` : 'Click to Browse Photo'}
                    </p>
                    <p className="text-[10px] text-sky-700">
                      {uploadedImage ? 'Click to replace photo' : 'Select high-resolution photo from device'}
                    </p>
                  </div>
                </div>

                {uploadError && (
                  <p className="text-xs text-rose-600 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {uploadError}
                  </p>
                )}
              </div>
            )}

            {/* 2. Custom Text / Message */}
            {options.allowText && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5 text-[#2874f0]" />
                    2. Add Custom Name, Text or Wish
                  </label>
                  <span className="text-[10px] text-slate-400">
                    {customText.length}/{options.maxCharacters || 30} chars
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={options.maxCharacters || 30}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="e.g. Rahul & Sneha ❤️ | Happy Birthday Papa"
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:border-[#2874f0] focus:ring-2 focus:ring-[#2874f0]/20 outline-hidden font-medium"
                />

                {/* Font Style Picker */}
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[10px] font-semibold text-slate-500">Text Style:</span>
                  {(['sans', 'serif', 'cursive'] as const).map(style => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setFontStyle(style)}
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border transition-colors capitalize ${
                        fontStyle === style 
                          ? 'bg-slate-900 text-white border-slate-900' 
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Color Selection */}
            {options.allowColor && options.colors && options.colors.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-[#2874f0]" />
                  3. Base Color / Theme: <span className="text-[#2874f0] font-semibold">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {options.colors.map(color => {
                    const isSelected = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 border transition-all ${
                          isSelected
                            ? 'border-[#0f172a] bg-[#0f172a] text-white shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span 
                          className="w-3 h-3 rounded-full border border-slate-300"
                          style={{ backgroundColor: getColorHex(color) }}
                        />
                        <span>{color}</span>
                        {isSelected && <Check className="w-3 h-3 text-sky-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. Size Selection */}
            {options.allowSize && options.sizes && options.sizes.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-[#2874f0]" />
                  4. Select Size / Variant: <span className="text-[#2874f0] font-semibold">{selectedSize}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {options.sizes.map(size => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                          isSelected
                            ? 'border-[#2874f0] bg-sky-50 text-[#0f172a]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Quantity & Customer Note */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-xs font-bold text-slate-900 block mb-1">
                  Quantity
                </label>
                <div className="flex items-center border border-slate-200 rounded-xl bg-white w-32 p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center font-bold text-slate-700"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center text-sm font-black text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center font-bold text-slate-700"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-900 block mb-1">
                  Total Custom Price
                </label>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="text-xl font-extrabold text-slate-950">
                    ₹{product.price * quantity}
                  </span>
                  {product.originalPrice && (
                    <span className="text-xs text-slate-400 line-through">
                      ₹{product.originalPrice * quantity}
                    </span>
                  )}
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                    Free Design Proof
                  </span>
                </div>
              </div>
            </div>

            {/* Special Instructions */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-900 block">
                Special Instructions (Optional)
              </label>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Please crop background, make text bold navy, urgent delivery needed..."
                rows={2}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-[#2874f0] focus:ring-2 focus:ring-[#2874f0]/20 outline-hidden resize-none"
              />
            </div>

            {/* Customer name for quick whatsapp */}
            <div className="space-y-1">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Name (Optional)"
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-[#2874f0] outline-hidden"
              />
            </div>

            {/* Actions: WhatsApp + Buy Now */}
            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleWhatsAppInstantOrder}
                id="whatsapp-custom-order-btn"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNowCustom}
                id="buy-now-custom-btn"
                className="flex-1 bg-[#2874f0] hover:bg-sky-600 active:scale-[0.98] text-white py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Buy Now (₹{product.price * quantity})</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
