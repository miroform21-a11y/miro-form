import Script from "next/script";

const CLARITY_PROJECT_ID = "zufb3nkdw5";

/**
 * Microsoft Clarity (session recordings and heatmaps). Loaded only on the production deployment, so that
 * local dev and Vercel previews don't pollute the recordings; the admin panel has its own layout and isn't tracked.
 */
export function Clarity() {
  if (process.env.VERCEL_ENV !== "production") return null;

  return (
    <Script id="ms-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_PROJECT_ID}");`}
    </Script>
  );
}
