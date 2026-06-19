import { useState } from "react";
import { View, Text, Image, Alert, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { supabase } from "./src/lib/storageClient";
import { decode } from "base64-arraybuffer";
import CustomButton from "./src/components/CustomButton";

const BUCKET_NAME = "imagenes-archivos";

type SelectedImage = {
  uri: string;
  base64: string;
  fileName: string;
};

type SelectedFile = {
  uri: string;
  name: string;
};

export default function Home() {
  const [image, setImage] = useState<SelectedImage | null>(null);
  const [file, setFile] = useState<SelectedFile | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      base64: true,
      quality: 1,
    });

    if (result.canceled) return;

    const asset = result.assets[0];

    const manipulated = await ImageManipulator.manipulateAsync(asset.uri, [], {
      format: ImageManipulator.SaveFormat.JPEG,
      compress: 1,
      base64: true,
    });

    setImage({
      uri: manipulated.uri,
      base64: manipulated.base64 ?? "",
      fileName: `image-${Date.now()}.jpg`,
    });
  };

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    setFile({
      uri: asset.uri,
      name: asset.name,
    });
  };

  const uploadImage = async (selectedImage: SelectedImage) => {
    if (!selectedImage.base64) {
      throw new Error("No se pudo leer la imagen.");
    }

    const path = `${Date.now()}-${selectedImage.fileName}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, decode(selectedImage.base64), {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (error) throw error;
  };

  const uploadFile = async (selectedFile: SelectedFile) => {
    const response = await fetch(selectedFile.uri);
    const blob = await response.blob();

    const path = `${Date.now()}-${selectedFile.name}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, blob, {
        upsert: false,
      });

    if (error) throw error;
  };

  const handleUpload = async () => {
    if (!image && !file) {
      Alert.alert("Aviso", "Primero selecciona una imagen o un archivo.");
      return;
    }

    try {
      setLoading(true);

      if (image) {
        await uploadImage(image);
      }

      if (file) {
        await uploadFile(file);
      }

      Alert.alert("Éxito", "Archivos subidos correctamente");
    } catch (error: any) {
      Alert.alert("Error", error.message ?? "Ocurrió un error al subir.");
    } finally {
      setLoading(false);
    }

    cancelImage();
    cancelFile();
  };

  const cancelImage = () => {
    setImage(null);
  };

  const cancelFile = () => {
    setFile(null);
  };

  return (
    <View style={styles.container}>
      <CustomButton
        title={"Seleccionar Imagen"}
        onPress={pickImage}
        variant="secondary"
      />

      {image && (
        <>
          <Image source={{ uri: image.uri }} style={styles.image} />
          <CustomButton
            title={"Cancelar imagen"}
            onPress={cancelImage}
            variant="tertiary"
          />
        </>
      )}

      <CustomButton
        title={"Seleccionar Archivo"}
        onPress={pickFile}
        variant="secondary"
      />

      {file && (
        <>
          <Text style={styles.fileName}>{file.name}</Text>
          <CustomButton
            title={"Cancelar archivo"}
            onPress={cancelFile}
            variant="tertiary"
          />
        </>
      )}

      <CustomButton title={"Subir a supabase"} onPress={handleUpload} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    gap: 20,
    backgroundColor: "#fff",
  },
  image: {
    width: 200,
    height: 200,
    alignSelf: "center",
    borderRadius: 12,
  },
  fileName: {
    textAlign: "center",
    color: "#007AFF",
    textDecorationLine: "underline",
    fontSize: 16,
  },
});
