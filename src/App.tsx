import React, {useState} from 'react';
import {MapContainer, TileLayer, FeatureGroup, Popup} from 'react-leaflet';
import {EditControl} from 'react-leaflet-draw';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';

const App: React.FC = () => {
    const [areas, setAreas] = useState<{ id: number; latlngs: any[] }[]>([]);

    const _onCreate = (e: any) => {
        const layer = e.layer;
        let latlngs: any[] = [];
        const leafletId = layer._leaflet_id;
        if (layer.getLatLngs) {
            // для многоугольников
            latlngs = layer.getLatLngs()[0];
            layer.bindPopup(`<b>Координаты:</b> <hr />` +
                latlngs
                    .map((latlng: any) => `${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`)
                    .join('<br />')
            );
        } else if (layer.getLatLng) {
            // для круга и маркера берем центровую точку
            const center = layer.getLatLng();
            latlngs = [center];
            let popupContent = `${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}`;
            if (layer.getRadius) {
                // для круга добавляем радиус
                popupContent += `<br />Радиус: ${layer.getRadius().toFixed(2)} метров`;
            }
            layer.bindPopup(popupContent);
        }
        layer.openPopup();
        setAreas(prev => [...prev, {id: leafletId, latlngs}]);

    };


    const _onEdited = (e: any) => {
        const layers = e.layers;

        setAreas(prevAreas => {
            let newAreas = [...prevAreas];
            layers.eachLayer((layer: any) => {
                let latlngs: any[] = [];

                if (layer.getLatLngs) {
                    latlngs = layer.getLatLngs()[0];
                    layer.bindPopup(`<b>Координаты:</b> <hr />` +
                        latlngs
                            .map((latlng: any) => `${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`)
                            .join('<br />')
                    );
                } else if (layer.getLatLng) {
                    const center = layer.getLatLng();
                    latlngs = [center];
                    let popupContent = `${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}`;
                    if (layer.getRadius) {
                        popupContent += `<br />Радиус: ${layer.getRadius().toFixed(2)} метров`;
                    }
                    layer.bindPopup(popupContent);

                }

                const leafletId = layer._leaflet_id;
                newAreas = newAreas.map(area =>
                    area.id === leafletId ? {...area, latlngs} : area
                );
            });
            return newAreas;
        });
    };

    const _onDeleted = (e: any) => {
        const deletedLayers = e.layers;

        setAreas(prevAreas => {
            const deletedIds: number[] = [];
            deletedLayers.eachLayer((layer: any) => {
                deletedIds.push(layer._leaflet_id);
            })

            return prevAreas.filter(area => !deletedIds.includes(area.id))
        })
    };


    return (
        <>
            <MapContainer
                center={[53.9, 27.5]}
                zoom={11}
                style={{height: '100vh', width: '100%'}}
            >
                <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <FeatureGroup>
                    <EditControl
                        position="topright"
                        draw={{
                            rectangle: true,
                            polygon: true,
                            circle: true,
                            polyline: false,
                            marker: false,
                        }}
                        onCreated={_onCreate}
                        onEdited={_onEdited}
                        onDeleted={_onDeleted}
                        edit={{edit: true, remove: true}}
                    />
                </FeatureGroup>
            </MapContainer>
        </>
    );
};

export default App;
