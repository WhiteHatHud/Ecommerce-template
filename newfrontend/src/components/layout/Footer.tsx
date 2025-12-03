import { Facebook, Instagram } from 'lucide-react';

// TikTok icon (not in lucide)
const TikTokIcon = () => (
  <svg
    className="h-5 w-5"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

export function Footer() {
  return (
    <footer className="footer-bg">
      <div className="container-wide py-12 md:py-16">
        <div className="flex flex-col items-center text-center space-y-6">
          {/* Social icons */}
          <div className="flex items-center gap-6">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-footer-foreground/70 hover:text-footer-foreground transition-colors"
              aria-label="Facebook"
            >
              <Facebook className="h-6 w-6" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-footer-foreground/70 hover:text-footer-foreground transition-colors"
              aria-label="Instagram"
            >
              <Instagram className="h-6 w-6" />
            </a>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-footer-foreground/70 hover:text-footer-foreground transition-colors"
              aria-label="TikTok"
            >
              <TikTokIcon />
            </a>
          </div>

          {/* Company name */}
          <div className="space-y-2">
            <p className="text-footer-foreground font-display text-lg">
              Ma'na Initiative LLP
            </p>
            <p className="text-footer-foreground/70 text-sm">
              36 Kandahar Street, Singapore 198893, Singapore
            </p>
          </div>

          {/* Copyright */}
          <div className="pt-4 border-t border-footer-foreground/20 w-full max-w-md">
            <p className="text-footer-foreground/60 text-xs">
              Copyright © 2025 Ma'na Initiative LLP - All Rights Reserved.
            </p>
          </div>
        </div>
      </div>

      {/* Powered by */}
      <div className="border-t border-footer-foreground/10">
        <div className="container-wide py-3">
          <p className="text-footer-foreground/40 text-xs text-right">
            Powered by Lovable
          </p>
        </div>
      </div>
    </footer>
  );
}
