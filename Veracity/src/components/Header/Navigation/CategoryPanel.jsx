import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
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
  Button,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Close";

import { useNavigate } from "react-router-dom";

import {
  FaTshirt,
  FaLaptop,
  FaCouch,
  FaIndustry,
  FaLightbulb,
  FaCar,
  FaTools,
  FaLeaf,
  FaPlug,
  FaShieldAlt,
  FaTruck,
  FaPaw,
  FaBook
} from "react-icons/fa";


// ---------------- CATEGORIES WITH LINKS ----------------

const CATEGORIES = [
  { id: "cat-1", name: "All Categories", icon: <FaBook />, link: "/categories" },
  { id: "cat-2", name: "Used Books", icon: <FaBook />, link: "/category/books" },
  { id: "cat-3", name: "Class Notes", icon: <FaBook />, link: "/category/notes" },
  { id: "cat-4", name: "Consumer Electronics", icon: <FaLaptop />, link: "/search/electronics" },
  { id: "cat-5", name: "Stationery", icon: <FaTools />, link: "/category/stationery" },
  { id: "cat-6", name: "Hostel Essentials", icon: <FaCouch />, link: "/category/hostel-essentials" },
  { id: "cat-7", name: "Cycles & Commute", icon: <FaCar />, link: "/category/cycles" },
  { id: "cat-8", name: "Accessories", icon: <FaTruck />, link: "/category/accessories" },
]
// ---------------- STYLE ----------------

const StyledListItem = styled(ListItemButton)(({ active }) => ({
  height: 56,
  borderRadius: 12,
  marginBottom: 8,
  backgroundColor: active ? "rgba(255, 107, 53, 0.1)" : "transparent",
  color: active ? "var(--color-brand-orange, #ff6b35)" : "rgba(255, 255, 255, 0.7)",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  position: "relative",
  overflow: "hidden",
  border: active ? "1px solid rgba(255, 107, 53, 0.3)" : "1px solid transparent",
  "&:hover": {
    backgroundColor: active ? "rgba(255, 107, 53, 0.15)" : "rgba(255, 255, 255, 0.05)",
    color: "#fff",
    transform: "translateX(4px)",
    borderColor: active ? "rgba(255, 107, 53, 0.5)" : "rgba(255, 255, 255, 0.1)",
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
    minWidth: 44,
    transition: "all 0.3s ease",
    transform: active ? "scale(1.1)" : "scale(1)",
  }
}));


export default function CategoryPanel({ isOpenCatPanel, closeCategoryPanel }) {

  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState("cat-3");

  const searchRef = useRef(null);


  const filtered = useMemo(() => {
    if (!search) return CATEGORIES;
    return CATEGORIES.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);


  const handleClickCategory = (cat) => {

    setActiveId(cat.id);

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
          width: 380,
          background: "linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.8))",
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
        <Typography fontWeight={900} sx={{ color: "#fff", fontSize: "1.4rem", letterSpacing: "-0.5px" }}>
          Explore
          <Typography component="span" fontWeight={900} sx={{ color: "var(--color-brand-orange, #ff6b35)", fontSize: "1.4rem" }}>.</Typography>
        </Typography>

        <IconButton onClick={closeCategoryPanel} sx={{ color: "rgba(255, 255, 255, 0.5)", background: "rgba(255,255,255,0.05)", backdropFilter: "blur(4px)", "&:hover": { color: "#fff", transform: "rotate(90deg)", background: "rgba(255,255,255,0.1)" }, transition: "all 0.3s ease" }}>
          <ClearIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* SEARCH */}
      <Box px={4} pb={3} sx={{ position: "relative", zIndex: 1 }}>
        <TextField
          inputRef={searchRef}
          fullWidth
          size="medium"
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              color: "#fff",
              borderRadius: "16px",
              boxShadow: "inset 0 2px 10px rgba(0,0,0,0.5)",
              "& fieldset": { borderColor: "rgba(255, 255, 255, 0.1)" },
              "&:hover fieldset": { borderColor: "rgba(255, 255, 255, 0.2)" },
              "&.Mui-focused fieldset": { borderColor: "var(--color-brand-orange, #ff6b35)", borderWidth: "1px" },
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

      <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.05)" }} />

      {/* CATEGORY LIST */}

      <Box sx={{ flex: 1, overflow: "auto", px: 3, py: 2, "&::-webkit-scrollbar": { display: "none" }, msOverflowStyle: "none", scrollbarWidth: "none", position: "relative", zIndex: 1 }}>

        <List>

          {filtered.map((cat) => {

            const active = cat.id === activeId;

            return (
              <StyledListItem
                key={cat.id}
                active={active ? 1 : 0}
                selected={active}
                onClick={() => handleClickCategory(cat)}
              >

                <ListItemIcon>
                  {cat.icon}
                </ListItemIcon>

                <ListItemText
                  primary={cat.name}
                  primaryTypographyProps={{
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.95rem"
                  }}
                />

              </StyledListItem>
            );
          })}

        </List>

      </Box>

      <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.05)" }} />

      <Box p={3} sx={{ background: "linear-gradient(to top, rgba(0,0,0,0.5), transparent)", position: "relative", zIndex: 1 }}>
        <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.3)", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase" }}>
          © Veracity Premium
        </Typography>
      </Box>

    </Drawer>
  );
}