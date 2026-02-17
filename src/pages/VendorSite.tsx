import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const VendorSite = () => {
  const { slug } = useParams<{ slug: string }>();
  const [html, setHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSite = async () => {
      if (!slug) {
        setError("No site found");
        setLoading(false);
        return;
      }

      const { data, error: dbError } = await supabase
        .from("vendors")
        .select("generated_html, vendor_name")
        .eq("slug", slug)
        .maybeSingle();

      if (dbError || !data) {
        setError("Site not found");
      } else {
        setHtml(data.generated_html);
      }
      setLoading(false);
    };

    fetchSite();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading menu...</div>
      </div>
    );
  }

  if (error || !html) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">😕 Site Not Found</h1>
          <p className="text-muted-foreground">This menu link may be invalid.</p>
        </div>
      </div>
    );
  }

  // Render the full HTML page
  return (
    <iframe
      srcDoc={html}
      title="Vendor Menu"
      className="w-full h-screen border-0"
      sandbox="allow-same-origin allow-popups allow-top-navigation"
    />
  );
};

export default VendorSite;
