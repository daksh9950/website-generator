import { useState } from "react";
import { ImageUploader } from "@/components/ImageUploader";
import { MenuPreview } from "@/components/MenuPreview";
import { QRCodeDisplay } from "@/components/QRCodeDisplay";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { generateSlug } from "@/lib/generate-slug";
import { toast } from "@/components/ui/sonner";
import { Sparkles, Zap, QrCode, Globe } from "lucide-react";

const Index = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [vendorName, setVendorName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [result, setResult] = useState<{
    html: string;
    url: string;
    structuredData: any;
  } | null>(null);

  const handleImageSelected = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  const handleClear = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
  };

  const handleGenerate = async () => {
    if (!file) {
      toast.error("Please upload a menu image first!");
      return;
    }

    setLoading(true);
    setProgress(10);
    setProgressText("Uploading image...");

    try {
      // 1. Upload image to storage
      const ext = file.name.split(".").pop() || "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${ext}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("menu-images")
        .upload(fileName, file, { contentType: file.type });

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

      const { data: urlData } = supabase.storage
        .from("menu-images")
        .getPublicUrl(uploadData.path);

      setProgress(30);
      setProgressText("AI is reading your menu...");

      // 2. Call edge function to process
      const slug = generateSlug(vendorName || "shop");

      const { data: fnData, error: fnError } = await supabase.functions.invoke(
        "process-menu",
        {
          body: {
            imageUrl: urlData.publicUrl,
            vendorName: vendorName || "My Shop",
            whatsappNumber: whatsapp,
            phoneNumber: phone,
            slug,
          },
        }
      );

      if (fnError) throw new Error(fnError.message);
      if (fnData?.error) throw new Error(fnData.error);

      setProgress(90);
      setProgressText("Building your website...");

      const siteUrl = `${window.location.origin}/site/${slug}`;

      setResult({
        html: fnData.vendor.generated_html,
        url: siteUrl,
        structuredData: fnData.structuredData,
      });

      setProgress(100);
      setProgressText("Done! 🎉");
      toast.success("Your micro website is ready!");
    } catch (err: any) {
      console.error("Generation error:", err);
      toast.error(err.message || "Something went wrong");
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  };

  return (
    <div className="min-h-screen">
      <style>{`/* Inserted UI stylesheet (from user-provided design) */
*{box-sizing:border-box;margin:0;padding:0}
html{font-size:16px;scroll-behavior:smooth}
body{font-family:'Plus Jakarta Sans',sans-serif;background:#FFFAF5;color:#1C0A00;overflow-x:hidden;min-height:100vh}
a{text-decoration:none}
img{max-width:100%;display:block}
button{cursor:pointer;border:none;font-family:inherit;font-size:inherit;transition:all .2s}
input,select,textarea{font-family:inherit;font-size:inherit}
.hidden{display:none!important}
.nav{position:sticky;top:0;z-index:200;display:flex;align-items:center;justify-content:space-between;padding:14px 32px;background:rgba(255,250,245,.92);backdrop-filter:blur(14px);border-bottom:1px solid rgba(232,73,15,.12)}
.nav-logo{display:flex;align-items:center;gap:8px;font-family:'Syne',sans-serif;font-size:1.2rem;font-weight:800;color:#E8490F}
.nav-cta{padding:10px 22px;background:#E8490F;color:white;border-radius:100px;font-weight:700;font-size:.85rem}
.hero{position:relative;overflow:hidden;padding:100px 24px 80px;text-align:center;background:#FFFAF5;min-height:92vh;display:flex;flex-direction:column;align-items:center;justify-content:center}
.hero-inner{position:relative;z-index:1;max-width:720px}
.hero-badge{display:inline-flex;align-items:center;gap:8px;background:#FFF0E6;border:1.5px solid rgba(232,73,15,.25);color:#E8490F;padding:8px 18px;border-radius:100px;font-size:.78rem;font-weight:700;margin-bottom:28px}
.hero-title{font-family:'Syne',sans-serif;font-weight:800;font-size:clamp(2.4rem,7vw,5rem);color:#1C0A00;line-height:1.04;letter-spacing:-.03em;margin-bottom:20px}
.hero-sub{font-size:clamp(.95rem,2.5vw,1.2rem);color:#6B5040;max-width:540px;margin:0 auto 36px;line-height:1.7}
.hero-btns{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin-bottom:48px}
.btn-primary-lg{padding:16px 34px;background:#E8490F;color:white;border-radius:100px;font-weight:700;font-size:1.05rem;font-family:'Syne',sans-serif}
.btn-ghost-lg{padding:16px 34px;background:transparent;border:2px solid rgba(28,10,0,.18);color:#6B5040;border-radius:100px}
.hero-stats{display:inline-flex;align-items:center;background:rgba(255,240,226,.7);border:1px solid rgba(232,73,15,.15);border-radius:16px;padding:16px 28px;gap:0}
.stat-item{text-align:center;padding:0 20px}
.how-section{padding:72px 24px;background:white;border-top:1px solid #F0E8DF}
.how-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;max-width:1000px;margin:0 auto 48px}
.how-card{background:#FFFAF5;border:1.5px solid #F0E8DF;border-radius:22px;padding:28px 24px;position:relative;overflow:hidden}
.app-footer{background:#1C0A00;color:rgba(255,255,255,.45);padding:24px 32px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:.8rem}
.page-wrap{max-width:800px;margin:0 auto;padding:48px 24px 72px}
.drop-zone{border:2.5px dashed rgba(232,73,15,.35);border-radius:24px;padding:60px 32px;text-align:center;background:rgba(255,244,237,.4)}
.drop-zone .dz-cta{display:inline-flex;align-items:center;gap:8px;background:#E8490F;color:white;padding:14px 30px;border-radius:100px;font-weight:700}
@media(max-width:640px){.nav{padding:12px 16px}}
.main-grid{max-width:1100px;margin:0 auto;padding:40px 24px 72px;display:grid;grid-template-columns:1fr;gap:24px}
@media(min-width:880px){.main-grid{grid-template-columns:1fr 480px}}
.panel{background:white;border:1.5px solid #EDE0D4;border-radius:16px;padding:20px}
.preview-box{border-radius:14px;border:1.5px solid #EDE0D4;padding:14px;min-height:360px;display:flex;align-items:center;justify-content:center}
`}</style>

      <nav className="nav">
        <div className="nav-logo">
          <span className="logo-icon">🌀</span>
          <span className="logo-text">SmallBiz<strong>Spinner</strong></span>
        </div>
        <button className="nav-cta" onClick={() => { const el = document.getElementById('uploader'); el?.scrollIntoView({ behavior: 'smooth' }); }}>
          Start Free →
        </button>
      </nav>

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-badge"><span className="hero-badge-dot"/>Free Forever • No Credit Card • For Every Vendor</div>
          <h1 className="hero-title">Your Street Stall<br/><em>Deserves a Website</em></h1>
          <p className="hero-sub">Upload your wall menu photo — we read it, build your site, and generate a QR code. Customers scan, browse, and order. All in under 60 seconds.</p>
          <div className="hero-btns">
            <button className="btn-primary-lg" onClick={() => { const el = document.getElementById('uploader'); el?.scrollIntoView({ behavior: 'smooth' }); }}>📷 Upload Menu Photo</button>
            <button className="btn-ghost-lg" onClick={() => { /* keep as UI only - no-op */ }}>✨ Try Sample Menu</button>
          </div>
          <div className="hero-stats">
            <div className="stat-item"><b>60s</b><span>Setup Time</span></div>
            <div className="stat-div"/>
            <div className="stat-item"><b>₹0</b><span>Cost Forever</span></div>
            <div className="stat-div"/>
            <div className="stat-item"><b>1 File</b><span>Download</span></div>
            <div className="stat-div"/>
            <div className="stat-item"><b>3G</b><span>Works On</span></div>
          </div>
        </div>
      </section>

      <main className="page-wrap">
        <div id="uploader" className="main-grid">
          <div className="panel">
            <h2 style={{fontFamily: 'Syne, sans-serif', marginBottom: 8}}>📸 Upload Your Menu Photo</h2>
            <p style={{color: '#6B5040', marginBottom: 18}}>Take a clear photo of your painted or handwritten wall menu. Or type items manually below.</p>
            <ImageUploader onImageSelected={handleImageSelected} preview={preview} onClear={handleClear} />

            <div style={{marginTop:16}}>
              <div style={{marginBottom:12}}>
                <Label htmlFor="vendorName">Shop Name</Label>
                <Input id="vendorName" placeholder="Ramesh Chai Stall" value={vendorName} onChange={(e) => setVendorName(e.target.value)} />
              </div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
                <div>
                  <Label htmlFor="whatsapp">WhatsApp (optional)</Label>
                  <Input id="whatsapp" placeholder="+91 98765 43210" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="phone">Phone (optional)</Label>
                  <Input id="phone" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
            </div>

            <div style={{marginTop:18}}>
              <Button onClick={handleGenerate} disabled={!file || loading} className="btn-primary-lg" size="lg">
                {loading ? <> <Sparkles className="h-5 w-5" /> Generating...</> : <> <Sparkles className="h-5 w-5" /> Generate Website</>}
              </Button>
            </div>

            {loading && (
              <div style={{marginTop:12}}>
                <Progress value={progress} className="h-2" />
                <p style={{textAlign:'center', marginTop:8}}>{progressText}</p>
              </div>
            )}
          </div>

          <div>
            <div className="panel preview-box">
              {result ? (
                <div style={{width:'100%'}}>
                  <MenuPreview html={result.html} />
                  <div style={{marginTop:12}}>
                    <QRCodeDisplay url={result.url} />
                  </div>
                </div>
              ) : (
                <div style={{textAlign:'center'}}>
                  <div style={{fontSize:48, color:'#B0A090'}}>📱</div>
                  <p style={{fontWeight:600}}>Your generated website will appear here</p>
                  <p style={{color:'#9C8B7A', marginTop:6}}>Upload a menu photo and click Generate</p>
                </div>
              )}
            </div>
            <footer className="app-footer" style={{marginTop:14}}>
              <span className="fl">🌀 SmallBizSpinner</span>
              <span>Made with ❤️ for India's 63 million street vendors • Free Forever</span>
            </footer>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
