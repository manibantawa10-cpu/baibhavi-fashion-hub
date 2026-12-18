'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, Search, UserRound, Heart, ShoppingBag, LogOut, LogIn, ChevronDown } from 'lucide-react';
import styles from './Header.module.css';

type HeaderProps = {
  logo: string;
  menu: boolean;
  setMenu: (open: boolean) => void;
  browse: (category: string) => void;
  setPanel: (panel: 'cart' | 'wishlist') => void;
  cartCount: number;
};

type ClothingCategory = {
  id: number;
  name: string;
  parentId: number | null;
};

type AccountStatus = 'loading' | 'guest' | 'signed-in' | 'error';

export default function Header({ logo, menu, setMenu, browse, setPanel, cartCount }: HeaderProps) {
  const [clothingOpen, setClothingOpen] = useState(false);
  const [categories, setCategories] = useState<ClothingCategory[]>([]);
  const [categoryStatus, setCategoryStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const clothingRef = useRef<HTMLDivElement>(null);
  const clothingButton = useRef<HTMLButtonElement>(null);

  const [accountOpen, setAccountOpen] = useState(false);
  const [accountStatus, setAccountStatus] = useState<AccountStatus>('loading');
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const accountRef = useRef<HTMLDivElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);

  // Refresh categories from the admin-managed taxonomy each time the menu opens.
  useEffect(() => {
    if (!clothingOpen) return;
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch('/api/categories', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Unable to load categories');
        const data: ClothingCategory[] = await response.json();
        if (!controller.signal.aborted) {
          setCategories(data);
          setCategoryStatus('ready');
        }
      } catch {
        if (!controller.signal.aborted) setCategoryStatus('error');
      }
    }
    void loadCategories();

    function handleOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !clothingRef.current?.contains(event.target)) {
        setClothingOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setClothingOpen(false);
        clothingButton.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      controller.abort();
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [clothingOpen]);

  function toggleClothing() {
    if (clothingOpen) {
      setClothingOpen(false);
      return;
    }
    setAccountOpen(false);
    setCategoryStatus('loading');
    setClothingOpen(true);
  }

  function browseClothing(category: string) {
    setClothingOpen(false);
    browse(category);
  }

  const parentCategories = categories.filter(category =>
    category.parentId === null || !categories.some(parent => parent.id === category.parentId)
  );

  // Check the real customer session whenever the dropdown opens.
  useEffect(() => {
    if (!accountOpen) return;
    const controller = new AbortController();

    async function checkAccount() {
      try {
        const response = await fetch('/api/customer/auth', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Unable to check account');
        const data = await response.json();
        if (!controller.signal.aborted) {
          setAccountStatus(data.customer ? 'signed-in' : 'guest');
        }
      } catch {
        if (!controller.signal.aborted) setAccountStatus('error');
      }
    }
    void checkAccount();

    function handleOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !accountRef.current?.contains(event.target)) {
        setAccountOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setAccountOpen(false);
        accountButton.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      controller.abort();
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [accountOpen]);

  function toggleAccount() {
    if (signingOut) return;
    if (accountOpen) {
      setAccountOpen(false);
      return;
    }
    setMenu(false);
    setClothingOpen(false);
    setAccountStatus('loading');
    setLogoutError('');
    setAccountOpen(true);
  }

  async function logout() {
    if (signingOut) return;
    setSigningOut(true);
    setLogoutError('');

    try {
      const response = await fetch('/api/customer/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
      if (!response.ok) throw new Error('Unable to log out');

      // Refresh the storefront so checkout, addresses and wishlist
      // all reset to guest mode. The existing local cart is preserved.
      window.location.reload();
    } catch {
      setLogoutError('Unable to log out. Please try again.');
      setSigningOut(false);
    }
  }

  return (
    <header>
      <div className="header-inner">
        <button className="mobile icon" aria-label="Menu" onClick={() => { setAccountOpen(false); setClothingOpen(false); setMenu(!menu); }}>
          <Menu />
        </button>
        <a href="#" className="logo">
          <img src={logo} alt="Baibhavi Fashion Hub" />
        </a>
        <nav className={`${styles.navigation} ${menu ? 'open' : ''}`} aria-label="Main navigation">
          <a href="#" onClick={() => { setClothingOpen(false); setMenu(false); }}>Home</a>
          <div className={styles.clothing} ref={clothingRef}>
            <button
              ref={clothingButton}
              type="button"
              className={`${styles.clothingTrigger} ${clothingOpen ? styles.active : ''}`}
              aria-expanded={clothingOpen}
              aria-controls={clothingOpen ? 'storefront-clothing-dropdown' : undefined}
              onClick={toggleClothing}
            >
              Clothing <ChevronDown size={15} aria-hidden="true" />
            </button>
            {clothingOpen && (
              <div className={styles.clothingDropdown} id="storefront-clothing-dropdown">
                <button className={styles.allClothing} type="button" onClick={() => browseClothing('All')}>
                  All clothing
                </button>
                {categoryStatus === 'loading' && <p className={styles.message} role="status">Loading categories…</p>}
                {categoryStatus === 'error' && <p className={styles.message} role="alert">Categories unavailable. Reopen to retry.</p>}
                {categoryStatus === 'ready' && parentCategories.map(parent => (
                  <div className={styles.categoryGroup} key={parent.id}>
                    <button className={styles.parentCategory} type="button" onClick={() => browseClothing(parent.name)}>
                      {parent.name}
                    </button>
                    {categories.filter(child => child.parentId === parent.id).map(child => (
                      <button className={styles.childCategory} type="button" key={child.id} onClick={() => browseClothing(child.name)}>
                        {child.name}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
          <a href="#categories" onClick={() => { setClothingOpen(false); setMenu(false); }}>Collections</a>
          <a href="/info/about" onClick={() => { setClothingOpen(false); setMenu(false); }}>About Us</a>
        </nav>
        <div className="actions">
          <div className={styles.account} ref={accountRef}>
            <button
              ref={accountButton}
              type="button"
              className={`icon ${accountOpen ? styles.active : ''}`}
              aria-label="My account"
              aria-expanded={accountOpen}
              aria-controls={accountOpen ? 'storefront-account-dropdown' : undefined}
              onClick={toggleAccount}
            >
              <UserRound />
            </button>

            {accountOpen && (
              <div className={styles.dropdown} id="storefront-account-dropdown">
                {accountStatus === 'loading' && <p className={styles.message} role="status">Loading account…</p>}
                {accountStatus === 'signed-in' && (
                  <>
                    <a className={styles.item} href="/account">
                      <UserRound size={18} aria-hidden="true" />
                      My Account
                    </a>
                    <button className={`${styles.item} ${styles.logout}`} type="button" disabled={signingOut} onClick={logout}>
                      <LogOut size={18} aria-hidden="true" />
                      {signingOut ? 'Logging out…' : 'Logout'}
                    </button>
                    {logoutError && <p className={styles.error} role="alert">{logoutError}</p>}
                  </>
                )}
                {accountStatus === 'guest' && (
                  <a className={styles.item} href="/account">
                    <LogIn size={18} aria-hidden="true" />
                    Sign in / Register
                  </a>
                )}
                {accountStatus === 'error' && (
                  <>
                    <p className={styles.message} role="alert">Could not check your session.</p>
                    <a className={styles.item} href="/account"><UserRound size={18} aria-hidden="true" />My Account</a>
                  </>
                )}
              </div>
            )}
          </div>
          <button className="icon" aria-label="Search" onClick={() => { document.getElementById('search')?.focus(); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); }}>
            <Search />
          </button>
          <button className="icon" aria-label="Wishlist" onClick={() => setPanel('wishlist')}>
            <Heart />
          </button>
          <button className="icon bag" aria-label="Shopping bag" onClick={() => setPanel('cart')}>
            <ShoppingBag />
            <span>{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
