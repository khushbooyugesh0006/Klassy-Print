import React, { useState } from 'react';
import { 
  BookOpen, 
  X, 
  Terminal, 
  Database, 
  CreditCard, 
  Globe, 
  Sparkles, 
  Check, 
  Copy,
  ChevronRight,
  Layers
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentationModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [activeDocTab, setActiveDocTab] = useState<'run' | 'products' | 'database' | 'payments' | 'deploy' | 'domain'>('run');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  if (!isOpen) return null;

  const copySnippet = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-4 sm:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-base sm:text-lg">
                Klassy Print • Architecture & Production Deployment Guide
              </h2>
              <p className="text-xs text-slate-400">
                Setup, Database Integrations (Firebase/Supabase), Razorpay/PhonePe, and Custom Domains
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Left Navigation, Right Content */}
        <div className="flex-1 flex flex-col sm:flex-row overflow-hidden">
          
          {/* Left Submenu */}
          <div className="w-full sm:w-56 bg-slate-50 border-r border-slate-200 p-3 sm:p-4 space-y-1 shrink-0 overflow-x-auto sm:overflow-y-auto">
            {[
              { id: 'run', label: '1. How to Run', icon: Terminal },
              { id: 'products', label: '2. Add Products', icon: Layers },
              { id: 'database', label: '3. Firebase / Supabase', icon: Database },
              { id: 'payments', label: '4. Razorpay / PhonePe', icon: CreditCard },
              { id: 'deploy', label: '5. Deploy to Web', icon: Sparkles },
              { id: 'domain', label: '6. Custom Domain', icon: Globe },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeDocTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveDocTab(tab.id as any)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Content View */}
          <div className="flex-1 p-5 sm:p-7 overflow-y-auto text-xs sm:text-sm text-slate-700 space-y-4 leading-relaxed">
            
            {/* 1. HOW TO RUN */}
            {activeDocTab === 'run' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">
                  How to Run the Project Locally
                </h3>
                <p>
                  Klassy Print is built with standard React 18+, TypeScript, Vite, and Tailwind CSS.
                </p>
                <div className="bg-slate-950 text-slate-100 p-4 rounded-2xl font-mono text-xs space-y-2 relative">
                  <p className="text-slate-400"># 1. Clone your project or extract downloaded ZIP</p>
                  <p>git clone &lt;your-repo-url&gt; klassy-print</p>
                  <p>cd klassy-print</p>
                  <p className="text-slate-400 pt-2"># 2. Install all dependencies</p>
                  <p>npm install</p>
                  <p className="text-slate-400 pt-2"># 3. Start high-speed local dev server</p>
                  <p>npm run dev</p>
                  <p className="text-slate-400 pt-2"># 4. Build for production</p>
                  <p>npm run build</p>
                </div>
                <p className="text-xs text-slate-500">
                  The dev server will launch at <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">http://localhost:3000</code>.
                </p>
              </div>
            )}

            {/* 2. ADD PRODUCTS */}
            {activeDocTab === 'products' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">
                  How to Add New Products & Customization Mockups
                </h3>
                <p>You can add products using two methods:</p>
                <ol className="list-decimal pl-5 space-y-2 text-xs">
                  <li>
                    <strong>From the Admin Panel UI (Instant):</strong> Go to <strong>Admin Dashboard</strong> &rarr; <strong>Products</strong> tab &rarr; click <strong>"Add New Product"</strong>. Set product name, price, category, stock, image URL, and toggle "Customizable Mockup".
                  </li>
                  <li>
                    <strong>In Code (`/src/data/mockData.ts`):</strong> Add an item to the <code className="bg-slate-100 px-1 rounded">PRODUCTS_DATA</code> array with full specifications, additional gallery images, color choices, and custom mockup template options.
                  </li>
                </ol>
              </div>
            )}

            {/* 3. FIREBASE / SUPABASE */}
            {activeDocTab === 'database' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">
                  Connecting Firebase or Supabase Database
                </h3>
                <p>
                  To sync orders, products, and customer uploads across devices permanently:
                </p>
                <div className="space-y-3">
                  <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                    <h4 className="font-bold text-slate-900">Option A: Firebase Firestore & Cloud Storage</h4>
                    <p className="text-xs text-slate-600 mt-1">
                      1. Create a project at <em>console.firebase.google.com</em>. Enable <strong>Firestore</strong> and <strong>Storage</strong>.
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      2. Add your config into <code className="bg-white px-1 py-0.5 rounded border border-slate-200">.env</code>:
                    </p>
                    <pre className="bg-slate-900 text-slate-100 p-2.5 rounded-xl text-[11px] mt-2 font-mono">
                      VITE_FIREBASE_API_KEY=AIzaSy...&#10;VITE_FIREBASE_AUTH_DOMAIN=klassyprint.firebaseapp.com&#10;VITE_FIREBASE_PROJECT_ID=klassyprint&#10;VITE_FIREBASE_STORAGE_BUCKET=klassyprint.appspot.com
                    </pre>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                    <h4 className="font-bold text-slate-900">Option B: Supabase (PostgreSQL + Buckets)</h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Create tables for <code className="bg-white px-1 rounded">products</code>, <code className="bg-white px-1 rounded">orders</code>, and a public bucket <code className="bg-white px-1 rounded">customer-uploads</code> for printed artwork.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 4. PAYMENTS */}
            {activeDocTab === 'payments' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">
                  Adding Real Indian Payment Gateways (Razorpay / PhonePe)
                </h3>
                <p>
                  To enable live automatic UPI (PhonePe, GPay, Paytm) and Cards:
                </p>
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs space-y-2 text-amber-950">
                  <h4 className="font-bold">Integrating Razorpay Standard Checkout:</h4>
                  <p>1. Register on <a href="https://razorpay.com" target="_blank" rel="noreferrer" className="underline font-bold">razorpay.com</a> and get your Key ID (rzp_live_xxx or rzp_test_xxx).</p>
                  <p>2. Add the script tag to <code className="bg-white px-1 rounded border border-amber-200">&lt;script src="https://checkout.razorpay.com/v1/checkout.js"&gt;&lt;/script&gt;</code>.</p>
                  <p>3. In <code className="bg-white px-1 rounded border border-amber-200">CheckoutPage.tsx</code>, initialize <code className="font-mono">new window.Razorpay(options).open()</code> with total amount in paise (<code className="font-mono">amount: finalTotal * 100</code>).</p>
                </div>
              </div>
            )}

            {/* 5. DEPLOY TO WEB */}
            {activeDocTab === 'deploy' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">
                  Deploying Klassy Print to Production
                </h3>
                <p>You can deploy this site in 1 click to any modern cloud host:</p>
                <ul className="space-y-2 list-disc pl-5 text-xs">
                  <li><strong>Vercel:</strong> Import GitHub repo &rarr; Framework preset: Vite &rarr; Deploy.</li>
                  <li><strong>Netlify:</strong> Drag and drop the <code className="bg-slate-100 px-1 rounded">dist/</code> folder created by <code className="bg-slate-100 px-1 rounded">npm run build</code>.</li>
                  <li><strong>Cloud Run / Docker:</strong> Build the container and expose port 3000.</li>
                </ul>
              </div>
            )}

            {/* 6. CUSTOM DOMAIN */}
            {activeDocTab === 'domain' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">
                  Connecting a Custom Domain (e.g., klassyprint.in)
                </h3>
                <p>To connect a custom domain bought from GoDaddy, Namecheap, or Google Domains:</p>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                  <p><strong>Step 1:</strong> In your hosting dashboard (e.g. Vercel, Netlify, or Cloud Run), click <em>"Domains"</em> &rarr; Add <code className="font-mono bg-white px-1 rounded border">klassyprint.in</code>.</p>
                  <p><strong>Step 2:</strong> In your domain DNS manager, add these records:</p>
                  <div className="bg-slate-900 text-white p-3 rounded-xl font-mono text-[11px] space-y-1">
                    <p>Type: A | Host: @ | Value: 76.76.21.21 (or host IP)</p>
                    <p>Type: CNAME | Host: www | Value: cname.vercel-dns.com</p>
                  </div>
                  <p><strong>Step 3:</strong> SSL certificates generate automatically within 5 minutes!</p>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500 font-semibold">
            Klassy Print • Rajpur, Rohtas, Bihar (9905542661)
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl"
          >
            Close Guide
          </button>
        </div>

      </div>
    </div>
  );
};
