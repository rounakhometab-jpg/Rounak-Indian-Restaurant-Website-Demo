import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import {
  ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check,
  ChevronLeft, ChevronRight, Clock3, Instagram, MapPin,
  Menu as MenuIcon, Minus, Phone, Plus, Search, ShoppingBag, Sparkles, Star,
  Utensils, X, Mail,
} from "lucide-react";
import "./_group.css";

type Dish = {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  tag?: string;
};

type CartItem = Dish & { quantity: number };

const imageBase = "/images/rounak/";
const dishes: Dish[] = [
  { id: 1, name: "Paneer Tikka", category: "Starters", price: 425, description: "Ajwain-marinated cottage cheese, charred peppers, mint chutney.", image: `${imageBase}paneer-tikka.jpg`, tag: "Vegetarian" },
  { id: 2, name: "Tandoori Chicken", category: "Tandoor", price: 575, description: "48-hour yoghurt marinade, smoked paprika, lemon and chaat masala.", image: `${imageBase}tandoori.jpg`, tag: "From the fire" },
  { id: 3, name: "Butter Chicken", category: "Main Course", price: 595, description: "Delhi-style tomato makhani, fenugreek, cultured butter.", image: `${imageBase}butter-chicken.jpg`, tag: "House favourite" },
  { id: 4, name: "Rounak Biryani", category: "Biryani", price: 625, description: "Dum-cooked basmati, saffron, tender chicken and fried onion.", image: `${imageBase}biryani.jpg`, tag: "Signature" },
  { id: 5, name: "Dal Makhani", category: "Dal", price: 395, description: "Black lentils slow-finished overnight with tomato and butter.", image: `${imageBase}butter-chicken.jpg`, tag: "Slow cooked" },
  { id: 6, name: "Garlic Naan", category: "Indian Breads", price: 175, description: "Tandoor-blistered bread, roasted garlic, coriander and ghee.", image: `${imageBase}tandoori.jpg` },
  { id: 7, name: "Saffron Gulab Jamun", category: "Desserts", price: 285, description: "Warm khoya dumplings, saffron cream, pistachio praline.", image: `${imageBase}dessert.jpg`, tag: "Sweet finish" },
  { id: 8, name: "Kashmiri Kahwa", category: "Beverages", price: 190, description: "Green tea, saffron, almond, cardamom and rose.", image: `${imageBase}dessert.jpg` },
];

const categories = ["All", "Starters", "Soups", "Tandoor", "Main Course", "Biryani", "Indian Breads", "Dal", "Rice", "Desserts", "Beverages"];
const gallery = [
  { image: `${imageBase}hero.jpg`, label: "The dining room" },
  { image: `${imageBase}biryani.jpg`, label: "Dum & fire" },
  { image: `${imageBase}paneer-tikka.jpg`, label: "The tandoor" },
  { image: `${imageBase}dessert.jpg`, label: "A sweet ending" },
];

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

function FallbackImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className={`rounak-fallback-image ${className}`} role="img" aria-label={alt}><Utensils size={28} /></div>;
  }
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}

function Stars() {
  return <div className="rounak-stars" aria-label="5 out of 5 stars">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} fill="currentColor" />)}</div>;
}

function RounakLogo() {
  return <a className="rounak-brand" href="#top" aria-label="Rounak home"><span className="rounak-brand-mark">R</span><span className="rounak-brand-copy"><span className="rounak-brand-name">Rounak</span><span className="rounak-brand-sub">Indian restaurant</span></span></a>;
}

export function RounakRestaurant() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [modalQuantity, setModalQuantity] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [reservationSent, setReservationSent] = useState(false);
  const [reservation, setReservation] = useState({ name: "", email: "", date: "", time: "", guests: "2", note: "" });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setParallax({ x: (event.clientX / window.innerWidth - .5) * 22, y: (event.clientY / window.innerHeight - .5) * 22 });
    };
    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  useEffect(() => {
    if (!selectedDish && !cartOpen && lightbox === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (lightbox !== null) setLightbox(null);
      else if (selectedDish) setSelectedDish(null);
      else setCartOpen(false);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedDish, cartOpen, lightbox]);

  const filteredDishes = useMemo(() => dishes.filter((dish) => {
    const matchesCategory = activeCategory === "All" || dish.category === activeCategory;
    const matchesSearch = `${dish.name} ${dish.description} ${dish.category}`.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesSearch;
  }), [activeCategory, query]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const whatsappUrl = "https://wa.me/917061559208?text=Hello%20Rounak%2C%20I%27d%20like%20to%20make%20a%20reservation.";

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenuOpen(false);
  };

  const addToCart = (dish: Dish, quantity = 1) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === dish.id);
      if (existing) return current.map((item) => item.id === dish.id ? { ...item, quantity: item.quantity + quantity } : item);
      return [...current, { ...dish, quantity }];
    });
    setSelectedDish(null);
    setModalQuantity(1);
    setCartOpen(true);
  };

  const changeQuantity = (id: number, delta: number) => {
    setCart((current) => current.map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0));
  };

  const handleReservation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setReservationSent(true);
  };

  const bookWhatsApp = () => window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  const heroStyle = { "--parallax-x": `${parallax.x}px`, "--parallax-y": `${parallax.y}px` } as CSSProperties;

  return (
    <main className="rounak" id="top" style={heroStyle}>
      <nav className="rounak-nav">
        <RounakLogo />
        <div className={`rounak-navlinks ${menuOpen ? "open" : ""}`}>
          <button onClick={() => scrollTo("story")}>Our story</button>
          <button onClick={() => scrollTo("menu")}>The menu</button>
          <button onClick={() => scrollTo("gallery")}>Atmosphere</button>
          <button onClick={() => scrollTo("reserve")}>Reservations</button>
        </div>
        <div className="rounak-nav-actions">
          <button className="rounak-icon-btn" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${cartCount} items`}><ShoppingBag size={17} />{cartCount > 0 && <span className="rounak-cart-count">{cartCount}</span>}</button>
          <button className="rounak-outline-btn" onClick={() => scrollTo("reserve")}>Reserve a table <ArrowUpRight size={14} /></button>
          <button className="rounak-icon-btn rounak-menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle menu">{menuOpen ? <X size={18} /> : <MenuIcon size={18} />}</button>
        </div>
      </nav>

      <section className="rounak-hero" aria-labelledby="hero-title">
        <div className="rounak-hero-content">
          <div className="rounak-eyebrow">A table in the warm light</div>
          <h1 id="hero-title">Come for the<br /><em>rounak.</em></h1>
          <p className="rounak-hero-desc">An evening of honest Indian cooking, old-world hospitality and the kind of fire you remember on the way home.</p>
          <div className="rounak-hero-actions">
            <button className="rounak-gold-btn" onClick={() => scrollTo("menu")}>Explore the menu <ArrowDown size={15} /></button>
            <button className="rounak-outline-btn" onClick={() => scrollTo("reserve")}>Reserve a table <CalendarDays size={14} /></button>
          </div>
        </div>
        <div className="rounak-orb" aria-hidden="true"><span className="rounak-particle" /><span className="rounak-particle" /><span className="rounak-particle" /><span className="rounak-particle" /></div>
        <div className="rounak-hero-scroll">Scroll to savour</div>
        <div className="rounak-hero-meta"><span><MapPin size={12} /> Patna, Bihar</span><span><Clock3 size={12} /> Open tonight · 11:30 pm</span></div>
      </section>

      <section className="rounak-section rounak-story" id="story">
        <div className="rounak-story-art"><span className="rounak-story-quote">“Every plate carries a little of where we come from.”</span></div>
        <div className="rounak-story-copy">
          <div className="rounak-section-kicker">01 · The Rounak way</div>
          <h2 className="rounak-section-title">A little more <em>light</em><br />on the table.</h2>
          <p>Rounak means radiance. It is the glow of a tandoor at dusk, the brass of a family kitchen, the face of a friend arriving late but hungry. We bring that glow into a room built for lingering.</p>
          <p>Our kitchen follows the Indian instinct to layer: smoke under spice, sweetness under heat, memory under every modern gesture. Nothing is rushed. Everything has a reason.</p>
          <div className="rounak-signature">— The Rounak kitchen</div>
        </div>
      </section>

      <section className="rounak-section rounak-menu-section" id="menu">
        <div className="rounak-section-head">
          <div><div className="rounak-section-kicker">02 · From our kitchen</div><h2 className="rounak-section-title">The <em>menu</em></h2></div>
          <p className="rounak-section-intro">Recipes with roots. Plates with a point of view. Find your next favourite below.</p>
        </div>
        <div className="rounak-menu-tools">
          <div className="rounak-search"><Search size={15} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search dishes, flavours..." aria-label="Search menu" /></div>
          <div className="rounak-filters" role="tablist" aria-label="Menu categories">
            {categories.map((category) => <button key={category} className={`rounak-filter ${activeCategory === category ? "active" : ""}`} onClick={() => setActiveCategory(category)} role="tab" aria-selected={activeCategory === category}>{category}</button>)}
          </div>
        </div>
        <div className="rounak-menu-grid">
          {filteredDishes.map((dish) => (
            <article className="rounak-dish" key={dish.id} onMouseMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); const x = ((event.clientX - rect.left) / rect.width - 0.5) * 7; const y = ((event.clientY - rect.top) / rect.height - 0.5) * -7; event.currentTarget.style.setProperty("--tilt-x", `${x}deg`); event.currentTarget.style.setProperty("--tilt-y", `${y}deg`); }} onMouseLeave={(event) => { event.currentTarget.style.setProperty("--tilt-x", "0deg"); event.currentTarget.style.setProperty("--tilt-y", "0deg"); }}>
              <div className="rounak-dish-image">
                <FallbackImage src={dish.image} alt={`${dish.name}, ${dish.category} at Rounak`} />
                {dish.tag && <span className="rounak-dish-tag">{dish.tag}</span>}
                <button className="rounak-dish-quick" onClick={() => { setSelectedDish(dish); setModalQuantity(1); }} aria-label={`Quick view ${dish.name}`}><ArrowUpRight size={15} /></button>
              </div>
              <div className="rounak-dish-copy">
                <div className="rounak-dish-top"><h3>{dish.name}</h3><span className="rounak-price">{formatPrice(dish.price)}</span></div>
                <p>{dish.description}</p>
                <button className="rounak-add" onClick={() => addToCart(dish)}><Plus size={13} /> Add to order</button>
              </div>
            </article>
          ))}
          {filteredDishes.length === 0 && <div className="rounak-empty">No dishes found in this corner of the kitchen. Try another search.</div>}
        </div>
      </section>

      <section className="rounak-section rounak-feature">
        <div className="rounak-feature-copy"><div className="rounak-section-kicker">Tonight's centrepiece</div><h2>Dum, smoke,<br /><em>patience.</em></h2><p>Our signature Rounak Biryani is sealed, slow-steamed and opened tableside. Order it for the table, then let the room go quiet for a moment.</p><button className="rounak-outline-btn" onClick={() => { setActiveCategory("Biryani"); scrollTo("menu"); }}>Find the biryani <ArrowRight size={14} /></button></div>
        <div className="rounak-feature-art"><FallbackImage src={`${imageBase}biryani.jpg`} alt="Rounak signature saffron biryani in a brass handi" /></div>
      </section>

      <section className="rounak-section rounak-gallery" id="gallery">
        <div className="rounak-section-head"><div><div className="rounak-section-kicker">03 · After sundown</div><h2 className="rounak-section-title">Inside <em>Rounak</em></h2></div><p className="rounak-section-intro">Brass, velvet, flame and a little bit of Patna after dark.</p></div>
        <div className="rounak-gallery-grid">
          {gallery.map((item, index) => <button className="rounak-gallery-item" key={item.label} onClick={() => setLightbox(index)} aria-label={`View ${item.label}`}><FallbackImage src={item.image} alt={item.label} /><span>{item.label}</span></button>)}
        </div>
      </section>

      <section className="rounak-section rounak-testimonials">
        <div className="rounak-section-head"><div><div className="rounak-section-kicker">04 · Word on the street</div><h2 className="rounak-section-title">Leave room<br />for <em>more.</em></h2></div><button className="rounak-outline-btn" onClick={bookWhatsApp}>Order on WhatsApp <ArrowUpRight size={14} /></button></div>
        <div className="rounak-testimonial-grid">
          <article className="rounak-review large"><Stars /><blockquote>“The biryani arrived with a cloud of saffron steam. We stopped talking and just ate. That is a very good sign.”</blockquote><cite>— Ananya S. · Local guide</cite></article>
          <article className="rounak-review"><Stars /><blockquote>“Beautifully judged spice. The dal is the kind you think about the next morning.”</blockquote><cite>— Ritesh K. · Dinner guest</cite></article>
          <article className="rounak-review"><Stars /><blockquote>“It feels special without feeling stiff. The room glows.”</blockquote><cite>— Meera P. · Dinner guest</cite></article>
        </div>
      </section>

      <section className="rounak-section rounak-reserve" id="reserve">
        <div className="rounak-reserve-copy"><div className="rounak-section-kicker">05 · Your table awaits</div><h2 className="rounak-section-title">Make an<br /><em>evening</em> of it.</h2><div className="rounak-hours"><span>Opening hours</span><p>Tuesday – Sunday<br />12:00 pm – 3:30 pm · 6:30 pm – 11:30 pm</p><div className="rounak-live">Open tonight · until 11:30 pm</div></div></div>
        {reservationSent ? <div className="rounak-confirmed"><Check size={26} /><div><h3>We have your request.</h3><p>Thank you, {reservation.name || "there"}. We will call or email to confirm your table for {reservation.guests} guests.</p><button className="rounak-outline-btn" onClick={() => setReservationSent(false)} style={{ marginTop: 21 }}>Make another request</button></div></div> : <form className="rounak-reserve-form" onSubmit={handleReservation}><div className="rounak-field"><label htmlFor="name">Your name</label><input id="name" required value={reservation.name} onChange={(e) => setReservation({ ...reservation, name: e.target.value })} placeholder="Ananya Sharma" /></div><div className="rounak-field"><label htmlFor="email">Email or phone</label><input id="email" required value={reservation.email} onChange={(e) => setReservation({ ...reservation, email: e.target.value })} placeholder="+91 or email" /></div><div className="rounak-field"><label htmlFor="date">Date</label><input id="date" required type="date" value={reservation.date} onChange={(e) => setReservation({ ...reservation, date: e.target.value })} /></div><div className="rounak-field"><label htmlFor="time">Time</label><select id="time" required value={reservation.time} onChange={(e) => setReservation({ ...reservation, time: e.target.value })}><option value="">Choose a time</option><option>7:00 pm</option><option>8:00 pm</option><option>9:00 pm</option><option>10:00 pm</option></select></div><div className="rounak-field"><label htmlFor="guests">Guests</label><select id="guests" value={reservation.guests} onChange={(e) => setReservation({ ...reservation, guests: e.target.value })}><option>2</option><option>3</option><option>4</option><option>5</option><option>6+</option></select></div><div className="rounak-field"><label htmlFor="note">A note for us</label><input id="note" value={reservation.note} onChange={(e) => setReservation({ ...reservation, note: e.target.value })} placeholder="Birthday, allergy, window seat..." /></div><div className="rounak-field full"><button className="rounak-gold-btn" type="submit">Request a reservation <ArrowUpRight size={14} /></button></div></form>}
      </section>

      <footer className="rounak-footer" id="contact">
        <div className="rounak-footer-grid"><div><RounakLogo /><p style={{ marginTop: 20, maxWidth: 250 }}>An Indian restaurant in Patna where the evening is always a little brighter.</p></div><div><h3>Find us</h3><a href="https://maps.google.com/?q=Patna+Bihar" target="_blank" rel="noreferrer"><MapPin size={13} /> Fraser Road, Patna</a><a href="tel:+917061559208"><Phone size={13} /> +91 7061559208</a></div><div><h3>Say hello</h3><a href="mailto:vrwebsitedevelopment@gmail.com"><Mail size={13} /> vrwebsitedevelopment@gmail.com</a><a href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Instagram size={13} /> @rounak.patna</a></div><div><h3>Stay in the glow</h3><p>New dishes, late tables and occasional good news.</p><button className="rounak-outline-btn" onClick={bookWhatsApp}>Join on WhatsApp <ArrowUpRight size={14} /></button></div></div>
        <div className="rounak-footer-bottom"><span>© 2024 Rounak Indian Restaurant</span><span>Made for long dinners</span></div>
      </footer>

      <a className="rounak-mobile-wa" href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Order on WhatsApp"><Phone size={20} /></a>
      <div className="rounak-mobile-nav"><button onClick={() => scrollTo("top")}><Sparkles size={16} />Home</button><button onClick={() => scrollTo("menu")}><Utensils size={16} />Menu</button><button onClick={() => scrollTo("reserve")}><CalendarDays size={16} />Reserve</button><button onClick={() => setCartOpen(true)}><ShoppingBag size={16} />Order {cartCount > 0 && `(${cartCount})`}</button></div>

      {selectedDish && <><div className="rounak-overlay" onClick={() => setSelectedDish(null)} /><div className="rounak-modal" role="dialog" aria-modal="true" aria-labelledby="quick-view-title"><div className="rounak-modal-image"><FallbackImage src={selectedDish.image} alt={selectedDish.name} /><button className="rounak-modal-close" onClick={() => setSelectedDish(null)} aria-label="Close quick view"><X size={17} /></button></div><div className="rounak-modal-copy"><div className="rounak-section-kicker">{selectedDish.category}</div><h2 id="quick-view-title">{selectedDish.name}</h2><p>{selectedDish.description} A plate designed to be shared, savoured, and remembered.</p><div className="rounak-modal-bottom"><span className="rounak-price">{formatPrice(selectedDish.price * modalQuantity)}</span><div style={{ display: "flex", gap: 12, alignItems: "center" }}><div className="rounak-qty"><button onClick={() => setModalQuantity((qty) => Math.max(1, qty - 1))} aria-label="Decrease quantity"><Minus size={14} /></button><span>{modalQuantity}</span><button onClick={() => setModalQuantity((qty) => qty + 1)} aria-label="Increase quantity"><Plus size={14} /></button></div><button className="rounak-gold-btn" onClick={() => addToCart(selectedDish, modalQuantity)}>Add to order</button></div></div></div></div></>}

      {cartOpen && <><div className="rounak-overlay" onClick={() => setCartOpen(false)} /><aside className="rounak-drawer open" aria-label="Your order"><div className="rounak-drawer-head"><h2>Your order</h2><button className="rounak-icon-btn" onClick={() => setCartOpen(false)} aria-label="Close order"><X size={17} /></button></div>{cart.length === 0 ? <div className="rounak-cart-empty"><ShoppingBag size={28} style={{ color: "var(--gold)", marginBottom: 14 }} /><p>Your order is waiting for its first plate.</p><button className="rounak-outline-btn" onClick={() => { setCartOpen(false); scrollTo("menu"); }}>Explore the menu</button></div> : <><div className="rounak-drawer-items">{cart.map((item) => <div className="rounak-cart-row" key={item.id}><FallbackImage src={item.image} alt={item.name} /><div className="rounak-cart-info"><h4>{item.name}</h4><p>{formatPrice(item.price * item.quantity)}</p></div><div className="rounak-cart-actions"><button onClick={() => changeQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}><Minus size={12} /></button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}><Plus size={12} /></button></div></div>)}</div><div className="rounak-drawer-total"><span>Total</span><span>{formatPrice(cartTotal)}</span></div><button className="rounak-gold-btn" style={{ marginTop: 18, width: "100%" }} onClick={bookWhatsApp}>Continue on WhatsApp <ArrowUpRight size={14} /></button></>}</aside></>}

      {lightbox !== null && <><div className="rounak-overlay" onClick={() => setLightbox(null)} /><div className="rounak-lightbox"><button className="rounak-lightbox-close" onClick={() => setLightbox(null)} aria-label="Close gallery"><X size={18} /></button><button className="rounak-lightbox-prev" onClick={() => setLightbox((lightbox + gallery.length - 1) % gallery.length)} aria-label="Previous image"><ChevronLeft size={20} /></button><FallbackImage src={gallery[lightbox].image} alt={gallery[lightbox].label} /><button className="rounak-lightbox-next" onClick={() => setLightbox((lightbox + 1) % gallery.length)} aria-label="Next image"><ChevronRight size={20} /></button></div></>}
    </main>
  );
}