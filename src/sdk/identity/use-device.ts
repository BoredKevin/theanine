import { useEffect, useState } from "preact/hooks";
import { resolveDeviceIdentity, type DeviceIdentity } from "./device-id";

export function useTheanineDevice(): DeviceIdentity {
  const [device, setDevice] = useState<DeviceIdentity>({
    deviceId: "thn_resolving",
    tier: "fingerprint",
    deviceName: "Living Room TV",
  });

  useEffect(() => {
    let mounted = true;
    void resolveDeviceIdentity().then((res) => {
      if (mounted) setDevice(res);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return device;
}
