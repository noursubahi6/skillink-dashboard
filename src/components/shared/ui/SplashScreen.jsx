
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import logoIntroVideo from "../../../assets/skillink.mp4";

export default function SplashScreen() {
  const [isVisible, setIsVisible] = useState(
    () => !sessionStorage.getItem("skillink_splash_shown")
  );

  const handleClose = () => {
    sessionStorage.setItem("skillink_splash_shown", "true");
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            height: "100dvh",
            zIndex: 999999,
            backgroundColor: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            lineHeight: 0,
            fontSize: 0,
          }}
        >
          <video
            src={logoIntroVideo}
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={handleClose}
            style={{
              display: "block",
              width: "min(420px, 78vw)",
              height: "auto",
              maxHeight: "78dvh",
              objectFit: "contain",
              border: "none",
              outline: "none",
              boxShadow: "none",
              textDecoration: "none",
              verticalAlign: "middle",
              background: "transparent",
              appearance: "none",
              WebkitAppearance: "none",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
