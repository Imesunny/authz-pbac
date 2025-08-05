import { useAppSelector } from "@/hooks/redux";
import { Polyhouse } from "@/pages/polyhouse/types";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import DashboardSensorCard from "./dashboardSensorCard";
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation, Autoplay } from "swiper/modules";
import "./style.scss";

interface DashboardPolyhouseCardProp {
  polyhouse: Polyhouse;
  isFarmTypeOpen?: boolean;
}

interface sensorPresenstEntityType {
  id: string;
  title: string;
  polyhouseId: string;
}

const DashboardPolyhouseCard = ({
  polyhouse,
  isFarmTypeOpen,
}: DashboardPolyhouseCardProp) => {
  const polyhouseSensor = useAppSelector(DashboardSelectors.SelectSensors);
  const [sensorPresenstEntity, setSensorPresenstEntity] = useState<
    sensorPresenstEntityType[] | null
  >();

  useEffect(() => {
    if (polyhouseSensor) {
      const sensorPresenstEntityRef: sensorPresenstEntityType[] = [];
      if (Object.keys(polyhouseSensor).includes(polyhouse.polyhouseId)) {
        sensorPresenstEntityRef.push({
          id: polyhouse.polyhouseId,
          title: polyhouse.name,
          polyhouseId: polyhouse.polyhouseId,
        });
      }

      polyhouse.zones.forEach((zone) => {
        if (zone.zoneId && Object.keys(polyhouseSensor).includes(zone.zoneId)) {
          sensorPresenstEntityRef.push({
            id: zone.zoneId,
            title: zone.name,
            polyhouseId: polyhouse.polyhouseId,
          });
        }
      });

      polyhouse.nurseries.forEach((nursery) => {
        if (
          nursery.nurseryId &&
          Object.keys(polyhouseSensor).includes(nursery.nurseryId)
        ) {
          sensorPresenstEntityRef.push({
            id: nursery.nurseryId,
            title: nursery.name,
            polyhouseId: polyhouse.polyhouseId,
          });
        }
      });

      setSensorPresenstEntity(sensorPresenstEntityRef);
    }
  }, [polyhouseSensor, polyhouse]);

  return (
    <div style={{ marginBottom: "10px" }}>
      {sensorPresenstEntity && (
        <Swiper
          slidesPerView={1}
          spaceBetween={15}
          navigation={true}
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
          }}
          modules={[Navigation, Autoplay]}
        >
          {sensorPresenstEntity.map((entity) => (
            <SwiperSlide key={`${entity.id}`}>
              <div data-testid="swiper">
                <DashboardSensorCard
                  id={entity.id}
                  title={entity.title}
                  polyhouseId={entity.polyhouseId}
                  isFarmTypeOpen={isFarmTypeOpen}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
};

export default DashboardPolyhouseCard;
