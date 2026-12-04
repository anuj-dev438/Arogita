
import "./Footer.css";

const columns = [
  {
    title: "Shop dairy",
    links: [
      { label: "Cow Milk", href: "/shop/cow-milk" },
      { label: "Buffalo Milk", href: "/shop/buffalo-milk" },
      { label: "Dairy Store", href: "/shop" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "My plans", href: "/plans" },
      { label: "Deliveries", href: "/deliveries" },
      { label: "Wallet", href: "/wallet" },
      { label: "My account", href: "/account" },
    ],
  },
  {
    title: "We're here to help",
    links: [
      { label: "Help & support", href: "/help" },
      { label: "Delivery information", href: "/delivery-information" },
      { label: "Privacy policy", href: "/privacy-policy" },
      { label: "Terms & conditions", href: "/terms" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">

        <div className="footer__top">

          {/* Brand Section */}
          <div className="footer__brand">

            <a href="/" className="footer__logo" aria-label="Aarogita home">
              <img src="/Images/logo2.png" alt="Aarogita" />
            </a>

            <h3 className="footer__tagline">
              Freshness, delivered daily.
            </h3>

            <p className="footer__desc">
              Milk and dairy favourites, delivered fresh to your
              doorstep, making everyday life healthier and easier.
            </p>

          </div>

          {/* Footer Links */}
          {columns.map((col) => (
            <div key={col.title} className="footer__col">

              <h4>{col.title}</h4>

              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>

            </div>
          ))}

        </div>

        {/* Bottom Footer */}
        <div className="footer__bottom">

          <span>
            © {new Date().getFullYear()} Aarogita. All rights reserved.
          </span>

          <span>
            Your dairy. Your routine.
          </span>

        </div>

      </div>
    </footer>
  );
}
