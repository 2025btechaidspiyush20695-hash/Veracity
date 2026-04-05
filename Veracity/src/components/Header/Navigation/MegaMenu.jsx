// MegaMenu.jsx
import React from "react";
import PropTypes from "prop-types";
import Popper from "@mui/material/Popper";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import { Link as RouterLink } from "react-router-dom";


/**
 * MegaMenu
 *
 * Props:
 *  - open: boolean
 *  - anchorEl: DOM node to anchor to
 *  - data: array of columns -> [{ title: 'Column Title', items: ['a','b'] }, ...]
 *  - onClose: fn
 *
 * This component doesn't manage open/close timers (Navigation already does).
 * It simply renders the large dropdown anchored to anchorEl.
 */
export default function MegaMenu({ open, anchorEl, data = [], onClose }) {
  // simple slug generator for links
  const slug = (s) =>
    s
      .toString()
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

  return (
    <Popper
      open={open}
      anchorEl={anchorEl}
      placement="bottom-start"
      modifiers={[
        {
          name: "offset",
          options: {
            offset: [0, 10],
          },
        },
        {
          name: "preventOverflow",
          options: {
            boundary: "viewport",
          },
        },
      ]}
      style={{ zIndex: 1400 }}
    >
      <Paper
        elevation={6}
        onMouseLeave={onClose}
        onMouseEnter={() => {}}
        sx={{
          borderRadius: 2,
          mt: 1,
          px: 2,
          py: 3,
          minWidth: 720,
          maxWidth: 1100,
          bgcolor: "rgba(15, 23, 42, 0.85)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          color: "#fff",
        }}
      >
        <Box sx={{ maxWidth: "1100px", width: "100%" }}>
          <Grid container spacing={2}>
            {/* Render each column passed in data */}
            {data && data.length > 0 ? (
              data.map((col, i) => (
                <Grid item xs={12 / Math.min(4, Math.max(1, data.length))} sm={Math.ceil(12 / Math.min(4, data.length))} md key={i}>
                  <Box sx={{ px: 1 }}>
                    {col.title && (
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1, color: "#fff" }}>
                        {col.title}
                      </Typography>
                    )}

                    <List disablePadding>
                      {(col.items || []).map((it) => (
                        <ListItemButton
                          key={it}
                          sx={{
                            py: 0.6,
                            px: 0.5,
                            borderRadius: 1,
                            "&:hover": { bgcolor: "rgba(255, 255, 255, 0.08)", color: "#fff" },
                            display: "block",
                            color: "rgba(255, 255, 255, 0.7)",
                            transition: "all 0.2s ease-in-out",
                          }}
                          component={RouterLink}
                          to={`/search/${slug(it)}`}
                          onClick={onClose}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {it}
                          </Typography>
                        </ListItemButton>
                      ))}
                    </List>
                  </Box>
                </Grid>
              ))
            ) : (
              <Grid item xs={12}>
                <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.5)" }}>
                  No categories available
                </Typography>
              </Grid>
            )}

            {/* Optional promo / image column (bottom-right in your screenshot) */}
            <Grid item xs={12} md={3} sx={{ display: { xs: "none", md: "block" } }}>
              <Box
                sx={{
                  borderRadius: 1,
                  bgcolor: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  p: 2,
                }}
              >
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Flat 20% Discount
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, my: 1 }}>
                    Lenovo IdeaPad
                  </Typography>
                  {/* placeholder image area */}
                  <Box
                    component="img"
                    src="https://m.media-amazon.com/images/I/81uW+uBpHFL._AC_UF350,350_QL80_.jpg"
                    alt="promo"
                    sx={{ width: "100%", borderRadius: 1 }}
                  />
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Popper>
  );
}

MegaMenu.propTypes = {
  open: PropTypes.bool,
  anchorEl: PropTypes.any,
  data: PropTypes.array,
  onClose: PropTypes.func,
};