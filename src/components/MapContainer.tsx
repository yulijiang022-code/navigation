import { useEffect, useRef, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';

interface MapContainerProps {
  center?: [number, number];
  zoom?: number;
  destination?: any;
  isNavigating?: boolean;
  onNavigationUpdate?: (status: {
    instruction: string;
    distance: number;
    stepBearing: number;
    userHeading: number;
  } | null) => void;
  onHeadingUpdate?: (heading: number) => void;
}

export default function MapContainer({ 
  center = [121.4737, 31.2304], 
  zoom = 12,
  destination,
  isNavigating,
  onNavigationUpdate,
  onHeadingUpdate
}: MapContainerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);
  const walkingRef = useRef<any>(null);
  const geolocationRef = useRef<any>(null);
  const watchIdRef = useRef<number | null>(null);
  const [userLocation, setUserLocation] = useState<any>(null);
  const [isAutoFollow, setIsAutoFollow] = useState(true);
  const [heading, setHeading] = useState(0);
  const isNavigatingRef = useRef(isNavigating);
  const headingRef = useRef(0);

  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      let h = 0;
      if ((e as any).webkitCompassHeading) {
        h = (e as any).webkitCompassHeading;
      } else if (e.alpha !== null) {
        h = 360 - e.alpha;
      }
      setHeading(h);
      headingRef.current = h;
      if (onHeadingUpdate) onHeadingUpdate(h);
    };

    window.addEventListener('deviceorientation', handleOrientation);
    window.addEventListener('deviceorientationabsolute', handleOrientation as any);
    
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('deviceorientationabsolute', handleOrientation as any);
    };
  }, []);

  useEffect(() => {
    isNavigatingRef.current = isNavigating;
  }, [isNavigating]);

  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 1.0;
    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    const key = import.meta.env.VITE_AMAP_KEY;
    const securityCode = import.meta.env.VITE_AMAP_SECURITY_CODE;

    if (!key) {
      setError('请在环境变量中设置 VITE_AMAP_KEY 以启用地图功能');
      return;
    }

    if (securityCode) {
      (window as any)._AMapSecurityConfig = { securityJsCode: securityCode };
    }

    AMapLoader.load({
      key: key,
      version: '2.0',
      plugins: ['AMap.Scale', 'AMap.ToolBar', 'AMap.ControlBar', 'AMap.Geolocation', 'AMap.Walking'],
    })
      .then((AMap) => {
        if (mapRef.current) {
          mapInstance.current = new AMap.Map(mapRef.current, {
            viewMode: '3D',
            zoom: zoom,
            center: center,
            mapStyle: 'amap://styles/light',
            pitch: 45, // Use a slight tilt for better 3D navigation feel
          });

          // Initialize plugins
          geolocationRef.current = new AMap.Geolocation({
            enableHighAccuracy: true,
            timeout: 10000,
            zoomToAccuracy: true,
            position: 'RB',
            showButton: false,
          });

          walkingRef.current = new AMap.Walking({
            map: mapInstance.current,
            hideMarkers: false,
          });

          // Map events
          mapInstance.current.on('dragstart', () => {
             setIsAutoFollow(false);
          });

          mapInstance.current.on('click', () => {
             // Request permission for orientation if needed (iOS)
             if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
               (DeviceOrientationEvent as any).requestPermission();
             }

             setIsAutoFollow(true);
             if (mapInstance.current) {
               mapInstance.current.setRotation(-headingRef.current, true);
             }

             if (isNavigatingRef.current && latestStepRef.current) {
               const { instruction, distance } = latestStepRef.current;
               speak(`请继续前行，约 ${distance} 米后 ${instruction}`);
             }
          });
        }
      })
      .catch((e) => {
        console.error('高德地图加载失败:', e);
        setError('地图加载失败，请检查 API Key 和控制台配置');
      });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.destroy();
      }
    };
  }, []);

  // Sync user location focus when auto-follow is on
  useEffect(() => {
    if (isAutoFollow && userLocation && mapInstance.current) {
      mapInstance.current.setCenter(userLocation, true);
      mapInstance.current.setRotation(-heading, true);
      
      if (mapInstance.current.getZoom() < 16) {
        mapInstance.current.setZoom(17, true);
      }
    }
  }, [userLocation, isAutoFollow, isNavigating, heading]);

  const lastStepIndexRef = useRef<number>(-1);
  const lastSpeakTimeRef = useRef<number>(0);
  const lastDeviationSpeakTimeRef = useRef<number>(0);
  const lastSearchTimeRef = useRef<number>(0);
  const lastSearchLocationRef = useRef<any>(null);
  const latestStepRef = useRef<{instruction: string, distance: number} | null>(null);
  const latestStepBearingRef = useRef<number | null>(null);

  // 2s Deviation Check Timer
  useEffect(() => {
    let interval: any;
    if (isNavigating) {
      interval = setInterval(() => {
        if (latestStepBearingRef.current !== null) {
          const target = latestStepBearingRef.current;
          const current = headingRef.current;
          // Calculate shortest signed angle difference
          let diff = (target - current + 540) % 360 - 180;
          
          if (Math.abs(diff) > 45) {
            const now = Date.now();
            // Don't announce too frequently (e.g., at least 8s between deviation warnings)
            if (now - lastDeviationSpeakTimeRef.current > 8000) {
              const direction = diff > 0 ? '右' : '左';
              speak(`偏离方向, 请向${direction}转 ${Math.abs(Math.round(diff))} 度`);
              lastDeviationSpeakTimeRef.current = now;
            }
          }
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isNavigating]);

  // Helper to calculate distance between two LngLats
  const getDistance = (p1: any, p2: any) => {
    const AMap = (window as any).AMap;
    if (!AMap || !p1 || !p2) return 0;
    return AMap.GeometryUtil.distance(p1, p2);
  };

  // Helper to calculate bearing between two points
  const getBearing = (p1: any, p2: any) => {
    const lng1 = p1.lng;
    const lat1 = p1.lat;
    const lng2 = p2.lng;
    const lat2 = p2.lat;

    const y = Math.sin((lng2 - lng1) * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180));
    const x = Math.cos(lat1 * (Math.PI / 180)) * Math.sin(lat2 * (Math.PI / 180)) -
              Math.sin(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.cos((lng2 - lng1) * (Math.PI / 180));
    const bearing = (Math.atan2(y, x) * (180 / Math.PI) + 360) % 360;
    return bearing;
  };

  // Navigation Lifecycle Logic
  useEffect(() => {
    if (!mapInstance.current || !walkingRef.current || !geolocationRef.current) return;

    if (isNavigating && destination?.location) {
      walkingRef.current.clear();
      setIsAutoFollow(true);
      lastStepIndexRef.current = -1;
      lastSpeakTimeRef.current = 0;
      lastSearchTimeRef.current = 0;
      lastSearchLocationRef.current = null;
      latestStepRef.current = null;
      latestStepBearingRef.current = null;
      lastDeviationSpeakTimeRef.current = 0;

      // 1. Get current position once to start
      geolocationRef.current.getCurrentPosition((status: string, result: any) => {
        if (status === 'complete') {
          const startPoint = result.position;
          const endPoint = destination.location;
          setUserLocation(startPoint);
          lastSearchLocationRef.current = startPoint;

          walkingRef.current.search(startPoint, endPoint, (status: string, result: any) => {
            if (status === 'complete') {
              mapInstance.current.setFitView(undefined, true, [60,60,200,60]); 
              
              if (result.routes && result.routes.length > 0) {
                const route = result.routes[0];
                const distance = route.distance > 1000 
                  ? (route.distance / 1000).toFixed(1) + ' 公里' 
                  : route.distance + ' 米';
                const duration = Math.ceil(route.time / 60);
                speak(`开始步行导航，全程约 ${distance}，预计耗时 ${duration} 分钟。请沿指引前行。`);

                const firstStep = route.steps[0];
                if (firstStep && onNavigationUpdate) {
                  const nextPoint = firstStep.path[0];
                  const stepBearing = getBearing(startPoint, nextPoint);
                  latestStepBearingRef.current = stepBearing;
                  onNavigationUpdate({
                    instruction: firstStep.instruction,
                    distance: firstStep.distance,
                    stepBearing: stepBearing,
                    userHeading: headingRef.current
                  });
                }

                setTimeout(() => {
                   setIsAutoFollow(true);
                }, 3000);
              }
            } else {
              speak('规划步行路线失败');
            }
          });

          // 3. Start real-time tracking
          watchIdRef.current = geolocationRef.current.watchPosition((status: string, res: any) => {
            if (status === 'complete') {
              const currentPos = res.position;
              setUserLocation(currentPos);

              // REASONABLE CHECK: Throttle and Distance Threshold
              const now = Date.now();
              const distMoved = lastSearchLocationRef.current 
                ? getDistance(currentPos, lastSearchLocationRef.current)
                : 999;

              // Only re-calculate if 5 seconds passed AND moved more than 5 meters
              // This drastically saves battery and API quota
              if (now - lastSearchTimeRef.current > 5000 && distMoved > 5) {
                lastSearchTimeRef.current = now;
                lastSearchLocationRef.current = currentPos;

                walkingRef.current.search(currentPos, destination.location, (status: string, result: any) => {
                  if (status === 'complete' && result.routes && result.routes.length > 0) {
                    const route = result.routes[0];
                    const firstStep = route.steps[0];
                    
                    if (firstStep) {
                      const nextPoint = firstStep.path[0];
                      const stepBearing = getBearing(currentPos, nextPoint);
                      latestStepBearingRef.current = stepBearing;
                      
                      latestStepRef.current = {
                        instruction: firstStep.instruction,
                        distance: firstStep.distance
                      };

                      if (onNavigationUpdate) {
                        onNavigationUpdate({
                          instruction: firstStep.instruction,
                          distance: firstStep.distance,
                          stepBearing: stepBearing,
                          userHeading: headingRef.current
                        });
                      }

                      // Voice guidance trigger
                      if (firstStep.instruction !== '' && (now - lastSpeakTimeRef.current > 15000)) {
                        const distanceToTurn = firstStep.distance;
                        let announceText = firstStep.instruction;
                        
                        if (distanceToTurn < 50) {
                          announceText = `请注意，${firstStep.instruction}`;
                        } else {
                          announceText = `请继续前行，约 ${distanceToTurn} 米后 ${firstStep.instruction}`;
                        }

                        speak(announceText);
                        lastSpeakTimeRef.current = now;
                      }
                    }
                  }
                });
              }
            }
          });

        } else {
          speak('定位失败，请检查权限');
        }
      });
    } else {
      // Cleanup Navigation
      if (onNavigationUpdate) onNavigationUpdate(null);
      if (walkingRef.current) walkingRef.current.clear();
      if (watchIdRef.current !== null) {
        geolocationRef.current.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setUserLocation(null);
      latestStepBearingRef.current = null;
    }

    return () => {
      if (watchIdRef.current !== null && geolocationRef.current) {
        geolocationRef.current.clearWatch(watchIdRef.current);
      }
    };
  }, [isNavigating, destination]);

  if (error) {
    return (
      <div className="w-full h-full bg-surface-container flex flex-col items-center justify-center p-6 text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center">
          <span className="text-error text-2xl">!</span>
        </div>
        <p className="text-on-surface-variant text-sm font-medium leading-relaxed">
          {error}
        </p>
        <a 
          href="https://console.amap.com/" 
          target="_blank" 
          rel="noreferrer"
          className="text-primary text-xs font-bold hover:underline"
        >
          前往高德开放平台获取 Key
        </a>
      </div>
    );
  }

  return <div ref={mapRef} className="w-full h-full" />;
}
