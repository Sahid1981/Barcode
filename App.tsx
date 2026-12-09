import { BarcodeScanningResult, CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, TouchableOpacity, View } from 'react-native';


interface ProductResponse {
  status: number;
  product?: { product_name?: string; brands?: string};
}

export default function App() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [barcode, setBarcode] = useState<string | null>(null)
  const [productName, setProductName] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(false)

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <Button onPress={requestPermission} title="grant permission" />
      </View>
    );
  }

  function toggleCameraFacing() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  async function barScan(scanResult: BarcodeScanningResult) {
    setBarcode(scanResult.data);
    setLoading(true);
    try{
      const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${scanResult.data}.json?fields=product_name,brands`);
      const json: ProductResponse = await response.json();
      if (json.status === 1) {
        setProductName(json.product?.product_name ?? "Nimetön tuote");
      }
      else {
        setProductName("Tuotetta ei löytynyt");
      }
    }
    catch (error) {
      setProductName("haku epäonnistui");
      console.error(error);
    }
    finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} barcodeScannerSettings={{
    barcodeTypes: ["ean13", "ean8"],
  }} onBarcodeScanned = {barcode ? undefined : barScan} />
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={toggleCameraFacing}>
          <Text style={styles.text}>Flip Camera</Text>
        </TouchableOpacity>
      </View>
    {barcode != null && ( 
      <View style={styles.resultContainer}>
        <Text style={styles.text}>Barcode</Text>
        <Text style={styles.text}>{barcode}</Text>
        {loading &&  <ActivityIndicator size="large" color="#007AFF" />}
        {productName != null && <Text style={styles.text}>{productName}</Text>}
        <Button title="Scan again" onPress={() => {setBarcode(null); setProductName(null)}} />
      </View>
    )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    backgroundColor: 'transparent',
    width: '100%',
    top: 40,
  },
  resultContainer: {
    alignItems: 'center',
    position: 'absolute',
    bottom: 64,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: '100%',
    paddingHorizontal: 64,
    paddingVertical: 10,
    gap: 8
  },
  button: {
    flex: 1,
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
});
