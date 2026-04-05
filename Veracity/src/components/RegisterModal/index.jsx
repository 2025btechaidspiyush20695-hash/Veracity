import React, { useEffect, useRef } from "react";

const RegisterModal = ({ isOpen, onClose, openLogin }) => {
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);

    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", esc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onMouseDown={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999
      }}
    >
      <div
        style={{
          width: "420px",
          background: "#fff",
          borderRadius: "16px",
          padding: "32px",
          position: "relative"
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "12px",
            right: "14px",
            border: "none",
            background: "none",
            fontSize: "20px",
            cursor: "pointer"
          }}
        >
          ✕
        </button>

        <h2>Create Account</h2>

        <input
          type="text"
          placeholder="Full Name"
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "16px",
            borderRadius: "10px",
            border: "1px solid #ddd"
          }}
        />

        <input
          type="email"
          placeholder="Email"
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "10px",
            borderRadius: "10px",
            border: "1px solid #ddd"
          }}
        />

        <input
          type="password"
          placeholder="Password"
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "10px",
            borderRadius: "10px",
            border: "1px solid #ddd"
          }}
        />

        <button
          style={{
            width: "100%",
            marginTop: "18px",
            padding: "12px",
            borderRadius: "10px",
            border: "none",
            background: "#198754",
            color: "#fff",
            fontWeight: "bold"
          }}
        >
          Register
        </button>

        <p style={{ textAlign: "center", marginTop: "14px" }}>
          Already have an account?{" "}
          <span
            onClick={() => {
              onClose();
              openLogin();
            }}
            style={{ color: "#198754", cursor: "pointer", fontWeight: "bold" }}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default RegisterModal;