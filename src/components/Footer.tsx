const footerLinks = {
  Product: ["Features", "How It Works", "Pricing", "Changelog"],
  Company: ["About", "Blog", "Careers", "Contact"],
  Legal: ["Privacy Policy", "Terms of Service", "Security"],
  Resources: ["Documentation", "API Reference", "Status", "Support"],
};

export default function Footer() {
  return (
    <footer className="bg-[#1A1A1A] border-t border-white/8 text-[#757575]">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-14">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <a href="/" className="flex items-center mb-4">
              <span
                className="font-bold text-xl"
                style={{ letterSpacing: "-0.12em", fontFamily: "var(--font-heading, Manrope, sans-serif)" }}
              >
                <span className="text-[#F4BA3E]">solar</span>
                <span className="text-white">connect</span>
                <span className="text-[#F4BA3E]">+</span>
              </span>
            </a>
            <p className="text-sm leading-relaxed text-[#616161] mb-4">
              The CRM built for solar installers who are serious about profitability.
            </p>
            <p className="text-xs text-[#424242]">
              Powered by clean energy ambition.
            </p>
          </div>

          {/* Nav columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <p className="text-xs font-semibold text-white tracking-widest uppercase mb-4">
                {category}
              </p>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-[#616161] hover:text-[#F4BA3E] transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#424242]">
          <p>© {new Date().getFullYear()} SolarConnect+. All rights reserved.</p>
          <p>
            Built for residential solar installers · 5–30 person teams ·
            Lead to PTO in one platform
          </p>
        </div>
      </div>
    </footer>
  );
}
