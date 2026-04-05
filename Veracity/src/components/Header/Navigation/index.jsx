import React, { useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { RiMenu2Fill } from "react-icons/ri";
import { LiaAngleDownSolid } from "react-icons/lia";
import { GoRocket } from "react-icons/go";
import { CATEGORIES } from "./data/categoriesData";
import MegaMenu from "./MegaMenu";
import CategoryPanel from "./CategoryPanel";
import { navigationConfig } from "../../../data/navigationConfig";

const Navigation = () => {
  const [isOpenCatPanel, setIsOpenCatPanel] = useState(false);
  
  const refs = useRef({});
  const openTimer = useRef();
  const closeTimer = useRef();

  const [activeMenu, setActiveMenu] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);

  const openMenu = useCallback((name) => {
    clearTimeout(closeTimer.current);
    openTimer.current = setTimeout(() => {
      setActiveMenu(name);
      setAnchorEl(refs.current[name]);
    }, 120);
  }, []);

  const closeMenu = useCallback(() => {
    clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => {
      setActiveMenu(null);
      setAnchorEl(null);
    }, 200);
  }, []);

  const immediateClose = () => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
    setActiveMenu(null);
    setAnchorEl(null);
  };

  return (
    <>
      <nav className="relative z-40 bg-transparent">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 flex items-center gap-4 py-1.5">
          
          <div className="hidden lg:block shrink-0">
            <button
              onClick={() => setIsOpenCatPanel(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white font-bold transition-all shadow-sm"
            >
              <RiMenu2Fill size={18} className="text-[var(--color-brand-orange)]" />
              <span className="text-[14px]">All Categories</span>
            </button>
          </div>

          <div className="hidden lg:flex flex-1 items-center justify-center">
            <ul className="flex items-center gap-6 xl:gap-8">
              {navigationConfig.map((item) => (
                <li
                  key={item.label}
                  ref={(el) => (refs.current[item.label] = el)}
                  onMouseEnter={() =>
                    item.label !== "Home" ? openMenu(item.label) : immediateClose()
                  }
                  onMouseLeave={closeMenu}
                  className="relative list-none group py-2"
                >
                  <Link
                    to={item.href}
                    className={`text-[14px] font-medium tracking-tight whitespace-nowrap ${
                      activeMenu === item.label ? "text-[var(--color-brand-orange)]" : "text-white"
                    }`}
                  >
                    {item.label}
                  </Link>

                  <AnimatePresence>
                    {activeMenu === item.label && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute left-1 right-1 -bottom-px h-[2px] bg-gradient-to-r from-[var(--color-brand-orange)] to-orange-500 rounded-full"
                      />
                    )}
                  </AnimatePresence>
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden lg:block shrink-0">
            <Link
              to="/categories"
              className="flex items-center gap-1.5 text-[14px] font-bold text-white hover:text-[var(--color-brand-orange)] transition-colors px-2 py-1.5 rounded-sm border border-transparent hover:border-white/50"
            >
              <GoRocket />
              Explore All Store →
            </Link>
          </div>
        </div>
      </nav>

      <div onMouseEnter={() => clearTimeout(closeTimer.current)} onMouseLeave={closeMenu}>
        <MegaMenu
          open={Boolean(activeMenu) && CATEGORIES[activeMenu]}
          anchorEl={anchorEl}
          data={CATEGORIES[activeMenu] ?? []}
          onClose={immediateClose}
        />
      </div>

      <CategoryPanel isOpenCatPanel={isOpenCatPanel} closeCategoryPanel={() => setIsOpenCatPanel(false)} />
    </>
  );
};

export default Navigation;