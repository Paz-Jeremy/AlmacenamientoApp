import React from "react";
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

type CustomButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "tertiary";
  loading?: boolean;
};

export default function CustomButton({
  title,
  onPress,
  variant = "primary",
  loading = false,
}: CustomButtonProps) {
  const styles = getStyles(variant);

  return (
    <TouchableOpacity
      style={[styles.button, loading && { opacity: 0.7 }]}
      onPress={onPress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color={styles.buttonText.color} />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const getStyles = (variant: "primary" | "secondary" | "tertiary") =>
  StyleSheet.create({
    button: {
      borderRadius: 6,
      backgroundColor:
        variant === "primary"
          ? "#2563eb"
          : variant === "secondary"
            ? "#e5e7eb"
            : "transparent",
      padding: 12,
      minHeight: 48,
      justifyContent: "center",
      alignItems: "center",
    },
    buttonText: {
      color:
        variant === "primary"
          ? "#ffffff"
          : variant === "secondary"
            ? "#1f2937"
            : "#FF0000",
      textAlign: "center",
      fontWeight: "600",
    },
  });
