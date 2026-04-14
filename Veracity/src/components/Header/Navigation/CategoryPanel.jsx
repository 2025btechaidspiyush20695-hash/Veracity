import React, { useState, useMemo, useRef } from "react";
import {
  Drawer,
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  TextField,
  InputAdornment,
  IconButton,
  Typography,
  Divider,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import {
  FaTshirt,
  FaLaptop,
  FaCouch,
  FaTv,
  FaHeart,
  FaDumbbell,
  FaFire,
  FaStar,
  FaTags,
  FaUser,
  FaHeadset,
  FaSignInAlt,
  FaFemale,
  FaChevronRight,
} from "react-icons/fa";
import { useShop } from "../../../context/ShopContext";

// ---------------- MENU STRUCTURE ----------------

const MENU_SECTIONS = [
  {
    title: "Trending",
    items: [
      { id: "t1", name: "Best Sellers", icon: <FaFire />, link: "/search/bestsellers" },
      { id: "t2", name: "New Releases", icon: <FaStar />, link: "/search/new" },
      { id: "t3", name: "Today's Deals", icon: <FaTags />, link: "/search/deals" },
    ]
  },
  {
    title: "Shop By Category",
    items: [
      { id: "c1", name: "Mobiles & Computers", icon: <FaLaptop />, link: "/category/electronics" },
      { id: "c2", name: "TV, Appliances & Audio", icon: <FaTv />, link: "/category/appliances" },
      { id: "c3", name: "Men's Fashion", icon: <FaTshirt />, link: "/category/mens-fashion" },
      { id: "c4", name: "Women's Fashion", icon: <FaFemale />, link: "/category/womens-fashion" },
      { id: "c5", name: "Home, Kitchen & Pets", icon: <FaCouch />, link: "/category/home" },
      { id: "c6", name: "Beauty, Health & Grocery", icon: <FaHeart />, link: "/category/beauty" },
      { id: "c7", name: "Sports, Fitness & Bags", icon: <FaDumbbell />, link: "/category/sports" },
    ]
  },
  {
    title: "Help & Settings",
    items: [
      { id: "h1", name: "Your Account", icon: <FaUser />, link: "/account", requireAuth: true },
      { id: "h2", name: "Customer Service", icon: <FaHeadset />, link: "/help-center" },
      { id: "h3", name: "Sign In", icon: <FaSignInAlt />, link: "/login", hideAuth: true },
    ]
  }
];

// ---------------- STYLE ----------------

const StyledListItem = styled(ListItemButton)(({ active }) => ({
  height: 52,
  borderRadius: 12,
  marginBottom: 4,
  backgroundColor: active ? "rgba(255, 107, 53, 0.1)" : "transparent",
  color: active ? "var(--color-brand-orange, #ff6b35)" : "rgba(255, 255, 255, 0.7)",
  transition: "all 0.2s ease-in-out",
  position: "relative",
  overflow: "hidden",
  border: active ? "1px solid rgba(255, 107, 53, 0.3)" : "1px solid transparent",
  "&:hover": {
    backgroundColor: active ? "rgba(255, 107, 53, 0.15)" : "rgba(255, 255, 255, 0.05)",
    color: "#fff",
    transform: "translateX(4px)",
    borderColor: active ? "rgba(255, 107, 53, 0.5)" : "rgba(255, 255, 255, 0.1)",
    "& .hover-arrow": {
      opacity: 1,
      transform: "translateX(0)",
    }
  },
  "&::before": {
    content: '""',
    position: "absolute",
    left: 0,
    top: "50%",
    transform: "translateY(-50%)",
    width: "4px",
    height: active ? "24px" : "0px",
    backgroundColor: "var(--color-brand-orange, #ff6b35)",
    borderRadius: "0 4px 4px 0",
    transition: "height 0.3s ease",
  },
  "& .MuiListItemIcon-root": {
    color: active ? "var(--color-brand-orange, #ff6b35)" : "rgba(255, 255, 255, 0.5)",
    minWidth: 40,
    transition: "all 0.3s ease",
    transform: active ? "scale(1.1)" : "scale(1)",
  }
}));

export default function CategoryPanel({ isOpenCatPanel, closeCategoryPanel }) {
  const navigate = useNavigate();
  const { user } = useShop();

  const [search, setSearch] = useState("");
  const searchRef = useRef(null);

  const flatItems = useMemo(() => {
    return MENU_SECTIONS.flatMap(section => section.items).filter(item => {
      // Filter out items based on auth state
      if (item.requireAuth && !user) return false;
      if (item.hideAuth && user) return false;
      return true;
    });
  }, [user]);

  const filteredItems = useMemo(() => {
    if (!search.trim()) return [];
    return flatItems.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, flatItems]);

  const handleClickCategory = (cat) => {
    if (cat.link) {
      navigate(cat.link);
    }
    closeCategoryPanel();
  };

  const clearSearch = () => {
    setSearch("");
    searchRef.current?.focus();
  };

  return (
    <Drawer
      anchor="left"
      open={isOpenCatPanel}
      onClose={closeCategoryPanel}
      PaperProps={{
        sx: {
          width: { xs: '85vw', sm: 380 },
          background: "linear-gradient(135deg, rgba(15, 23, 42, 0.98), rgba(9, 14, 23, 0.95))",
          backdropFilter: "blur(24px)",
          borderRight: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "20px 0 60px rgba(0, 0, 0, 0.5)",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          overflow: "hidden"
        }
      }}
    >
      {/* BACKGROUND GLOW */}
      <Box sx={{ position: "absolute", top: -100, left: -100, width: 300, height: 300, background: "rgba(255, 107, 53, 0.08)", filter: "blur(100px)", borderRadius: "50%", pointerEvents: "none" }} />

      {/* HEADER */}
      <Box px={4} py={3} display="flex" justifyContent="space-between" alignItems="center" sx={{ position: "relative", zIndex: 1 }}>
        <Typography fontWeight={900} sx={{ color: "#fff", fontSize: "1.5rem", letterSpacing: "-0.5px" }}>
          Explore
          <Typography component="span" fontWeight={900} sx={{ color: "var(--color-brand-orange, #ff6b35)", fontSize: "1.5rem" }}>.</Typography>
        </Typography>

        <IconButton onClick={closeCategoryPanel} sx={{ color: "rgba(255, 255, 255, 0.5)", background: "rgba(255,255,255,0.05)", backdropFilter: "blur(4px)", "&:hover": { color: "#fff", transform: "rotate(90deg)", background: "rgba(255,255,255,0.1)" }, transition: "all 0.3s ease" }}>
          <ClearIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* SEARCH */}
      <Box px={4} pb={2} sx={{ position: "relative", zIndex: 1 }}>
        <TextField
          inputRef={searchRef}
          fullWidth
          size="medium"
          placeholder="Search menu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              color: "#fff",
              borderRadius: "16px",
              boxShadow: "inset 0 2px 10px rgba(0,0,0,0.5)",
              transition: "all 0.3s ease",
              "& fieldset": { borderColor: "rgba(255, 255, 255, 0.1)" },
              "&:hover fieldset": { borderColor: "rgba(255, 255, 255, 0.2)" },
              "&.Mui-focused fieldset": { borderColor: "var(--color-brand-orange, #ff6b35)", borderWidth: "1px" },
              "&.Mui-focused": { backgroundColor: "rgba(0,0,0,0.6)" },
            },
            "& .MuiInputAdornment-root svg": {
              color: "rgba(255, 255, 255, 0.4)",
            },
            "& input::placeholder": {
              color: "rgba(255, 255, 255, 0.3)",
              fontWeight: 500,
              opacity: 1,
            }
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: search && (
              <IconButton onClick={clearSearch} size="small" sx={{ color: "rgba(255, 255, 255, 0.5)" }}>
                <ClearIcon fontSize="small" />
              </IconButton>
            )
          }}
        />
      </Box>

      {/* CATEGORY LIST */}
      <Box sx={{ flex: 1, overflow: "auto", px: 3, pt: 1, pb: 4, "&::-webkit-scrollbar": { width: '4px' }, "&::-webkit-scrollbar-thumb": { background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }, position: "relative", zIndex: 1 }}>
        <List sx={{ pt: 0 }}>
          {search.trim() ? (
            // Search Results
            filteredItems.length > 0 ? (
              filteredItems.map((cat) => (
                <StyledListItem key={cat.id} active={0} onClick={() => handleClickCategory(cat)}>
                  <ListItemIcon>{cat.icon}</ListItemIcon>
                  <ListItemText primary={cat.name} primaryTypographyProps={{ fontWeight: 600, fontSize: "0.95rem" }} />
                  <FaChevronRight className="hover-arrow" style={{ opacity: 0, transform: "translateX(-10px)", transition: "all 0.3s ease", color: "var(--color-brand-orange)", fontSize: "12px" }} />
                </StyledListItem>
              ))
            ) : (
              <Box py={4} textAlign="center">
                <Typography color="rgba(255,255,255,0.4)" fontSize="0.9rem">No menu items found for "{search}"</Typography>
              </Box>
            )
          ) : (
            // Standard Grouped Menu
            MENU_SECTIONS.map((section, idx) => {
              const visibleItems = section.items.filter(item => {
                if (item.requireAuth && !user) return false;
                if (item.hideAuth && user) return false;
                return true;
              });

              if (visibleItems.length === 0) return null;

              return (
                <Box key={section.title} sx={{ mb: 3 }}>
                  <Typography sx={{ px: 2, pb: 1.5, fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "1.5px", color: "rgba(255,255,255,0.4)" }}>
                    {section.title}
                  </Typography>
                  {visibleItems.map((cat) => (
                    <StyledListItem key={cat.id} active={0} onClick={() => handleClickCategory(cat)}>
                      <ListItemIcon>{cat.icon}</ListItemIcon>
                      <ListItemText primary={cat.name} primaryTypographyProps={{ fontWeight: 600, fontSize: "0.95rem" }} />
                      <FaChevronRight className="hover-arrow" style={{ opacity: 0, transform: "translateX(-10px)", transition: "all 0.3s ease", color: "var(--color-brand-orange)", fontSize: "12px" }} />
                    </StyledListItem>
                  ))}
                  {idx !== MENU_SECTIONS.length - 1 && (
                    <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.05)", mx: 2, mt: 3 }} />
                  )}
                </Box>
              );
            })
          )}
        </List>
      </Box>

      {/* FOOTER */}
      <Box p={3} sx={{ background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)", position: "relative", zIndex: 1, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
           <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.3)", fontWeight: 800, letterSpacing: "1px", textTransform: "uppercase" }}>
             Veracity Premium
           </Typography>
           {user && (
             <Typography variant="caption" sx={{ color: "var(--color-brand-orange)", fontWeight: 800, backgroundColor: "rgba(255,107,53,0.1)", px: 1.5, py: 0.5, borderRadius: "4px" }}>
               {user.name.split(' ')[0]}
             </Typography>
           )}
        </Box>
      </Box>
    </Drawer>
  );
}