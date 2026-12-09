import { BarcodeScanningResult, CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { Button, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function App() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [barcode, setBarcode] = useState<string | null>(null)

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

  function barScan(scanResult: BarcodeScanningResult) {
    setBarcode(scanResult.data);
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
        <Button title="Scan again" onPress={() => setBarcode(null)} />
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
