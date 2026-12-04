
import React, { useState, useRef, useEffect } from "react";

import {
  MapPin,
  Check,
  X,
  Camera,
  LocateFixed,
} from "lucide-react";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";

import {
  addressFormData,
  photoUploadData,
  actions,
  footerData,
} from "../../Data/dara6";

// Address API service
import addressAPI from "../../services/address";

// Leaflet marker configuration
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const defaultPosition = [20.5937, 78.9629];

// Update map position
const MapUpdater = ({ position }) => {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo([position.lat, position.lng], 16, {
        animate: true,
        duration: 1.5,
      });
    }
  }, [position, map]);

  return null;
};

// Map click handler
const MapClickHandler = ({ onLocationChange }) => {
  useMapEvents({
    click(e) {
      onLocationChange({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      });
    },
  });

  return null;
};

// Draggable marker
const LocationMarker = ({ position, onLocationChange }) => {
  if (!position) return null;

  return (
    <Marker
      position={[position.lat, position.lng]}
      draggable
      eventHandlers={{
        dragend: (e) => {
          const newPosition = e.target.getLatLng();

          onLocationChange({
            lat: newPosition.lat,
            lng: newPosition.lng,
          });
        },
      }}
    />
  );
};

const DeliveryAddress = () => {
  // Location states
  const [location, setLocation] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");

  // Photo states
  const fileInputRef = useRef(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  // API states
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [apiError, setApiError] = useState("");

  // Address form
  const [formValues, setFormValues] = useState({
    type: "HOME",
    recipientName: "",
    recipientPhone: "",
    flat: addressFormData.flatBuilding.value || "",
    landmark: addressFormData.landmark.value || "",
    instructions: addressFormData.instructions.value || "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  const [isChecked, setIsChecked] = useState(true);

  // Current location
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(
        "Geolocation is not supported by your browser."
      );
      return;
    }

    setLoadingLocation(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });

        setLoadingLocation(false);
      },
      (error) => {
        setLoadingLocation(false);

        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError(
              "Location permission denied. Please allow location access."
            );
            break;

          case error.POSITION_UNAVAILABLE:
            setLocationError(
              "Your current location is unavailable."
            );
            break;

          case error.TIMEOUT:
            setLocationError(
              "Location request timed out. Try again."
            );
            break;

          default:
            setLocationError(
              "Unable to detect your location."
            );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  };

  // Map location change
  const handleLocationChange = (newLocation) => {
    setLocation(newLocation);
    setLocationError("");
  };

  // Input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccessMessage("");
    setApiError("");
  };

  // Open photo gallery
  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  // Select photo
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setApiError("Please select a valid image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setApiError("Image size must be less than 10 MB.");
      return;
    }

    setApiError("");
    setSelectedPhoto(file);
  };

  // Photo preview
  useEffect(() => {
    if (!selectedPhoto) {
      setPhotoPreview(null);
      return;
    }

    const imageUrl = URL.createObjectURL(selectedPhoto);

    setPhotoPreview(imageUrl);

    return () => {
      URL.revokeObjectURL(imageUrl);
    };
  }, [selectedPhoto]);

  // Remove photo
  const handleRemovePhoto = () => {
    setSelectedPhoto(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // SAVE ADDRESS API INTEGRATION
  const handleSaveAddress = async (e) => {
    e.preventDefault();

    setSuccessMessage("");
    setApiError("");

    // Prepare backend payload
    const payload = {
      type: formValues.type,
      recipientName: formValues.recipientName.trim(),
      recipientPhone: formValues.recipientPhone.trim(),

      line1: formValues.flat.trim(),
      landmark: formValues.landmark.trim() || undefined,
      deliveryInstructions:
        formValues.instructions.trim() || undefined,

      city: formValues.city.trim(),
      state: formValues.state.trim(),
      postalCode: formValues.postalCode.trim(),
      country: formValues.country.trim(),

      shareDoorPhotoWithPartner: isChecked,

      ...(location && {
        lat: location.lat,
        long: location.lng,
      }),
    };

    try {
      setSaving(true);

      const response = await addressAPI.addAddress(payload);

      setSuccessMessage(
        response.message || "Address saved successfully!"
      );

      // Reset form after successful save
      setFormValues({
        type: "HOME",
        recipientName: "",
        recipientPhone: "",
        flat: "",
        landmark: "",
        instructions: "",
        city: "",
        state: "",
        postalCode: "",
        country: "India",
      });

      setLocation(null);
      setSelectedPhoto(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setIsChecked(true);
    } catch (error) {
      console.error("Save address error:", error);

      setApiError(
        error.message || "Unable to save address. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfaf4] font-sans text-gray-800 flex flex-col">
      <main className="max-w-6xl mx-auto w-full px-4 py-6 flex-grow">

        {/* HEADER */}
        <div className="mb-8 text-left">
          <h1 className="!text-3xl font-bold !text-[#1b462e] !mb-2">
            Delivery Address
          </h1>

          <p className="text-sm text-gray-500">
            Help your delivery partner find your doorstep.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

          {/* LEFT SIDE: MAP */}
          <div className="flex flex-col gap-4 w-full min-w-0">

            <div className="relative isolate w-full h-[500px] rounded-2xl block border border-gray-200 shadow-sm">

              <MapContainer
                center={defaultPosition}
                zoom={5}
                scrollWheelZoom
                className="delivery-map"
                style={{
                  width: "100%",
                  height: "100%",
                  minHeight: "500px",
                }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapUpdater position={location} />

                <MapClickHandler
                  onLocationChange={handleLocationChange}
                />

                <LocationMarker
                  position={location}
                  onLocationChange={handleLocationChange}
                />
              </MapContainer>

              {/* CURRENT LOCATION BUTTON */}
              <button
                type="button"
                onClick={handleCurrentLocation}
                disabled={loadingLocation}
                className="absolute bottom-4 left-4 right-4 z-[1000] bg-white text-gray-900 font-bold py-3 rounded-xl shadow-md hover:bg-gray-50 transition-colors text-sm flex justify-center items-center gap-2 disabled:opacity-60"
              >
                <LocateFixed
                  size={18}
                  className="text-[#2e6b52]"
                />

                {loadingLocation
                  ? "Detecting Location..."
                  : actions.useCurrentLocation}
              </button>
            </div>

            {/* LOCATION DETAILS */}
            {location && (
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <p className="text-sm font-semibold text-[#2e6b52] mb-3">
                  <MapPin size={16} className="inline mr-1" />
                  Location Selected
                </p>

                <p className="text-xs text-gray-600">
                  Latitude: {location.lat.toFixed(6)}
                </p>

                <p className="text-xs text-gray-600 mt-1">
                  Longitude: {location.lng.toFixed(6)}
                </p>

                <p className="text-xs text-gray-400 mt-2">
                  Click on the map or drag the marker to change location.
                </p>
              </div>
            )}

            {locationError && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">
                {locationError}
              </p>
            )}
          </div>

          {/* RIGHT SIDE: ADDRESS FORM */}
          <form
            onSubmit={handleSaveAddress}
            className="flex flex-col space-y-3 min-w-0"
          >

            {/* ADDRESS TYPE */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                Address Type
              </label>

              <select
                name="type"
                value={formValues.type}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52]"
                required
              >
                <option value="HOME">Home</option>
                <option value="WORK">Work</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {/* RECIPIENT NAME */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                Recipient Name
              </label>

              <input
                type="text"
                name="recipientName"
                value={formValues.recipientName}
                onChange={handleChange}
                placeholder="Enter recipient name"
                maxLength={100}
                required
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52] focus:ring-1 focus:ring-[#2e6b52]"
              />
            </div>

            {/* PHONE */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                Phone Number
              </label>

              <input
                type="tel"
                name="recipientPhone"
                value={formValues.recipientPhone}
                onChange={handleChange}
                placeholder="Enter 10-15 digit phone number"
                minLength={10}
                maxLength={15}
                required
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52] focus:ring-1 focus:ring-[#2e6b52]"
              />
            </div>

            {/* FLAT / BUILDING */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                {addressFormData.flatBuilding.label}
              </label>

              <input
                type="text"
                name="flat"
                value={formValues.flat}
                onChange={handleChange}
                placeholder={addressFormData.flatBuilding.placeholder}
                maxLength={255}
                required
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52] focus:ring-1 focus:ring-[#2e6b52]"
              />
            </div>

            {/* LANDMARK */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                {addressFormData.landmark.label}
              </label>

              <input
                type="text"
                name="landmark"
                value={formValues.landmark}
                onChange={handleChange}
                placeholder={addressFormData.landmark.placeholder}
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52] focus:ring-1 focus:ring-[#2e6b52]"
              />
            </div>

            {/* CITY */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                City
              </label>

              <input
                type="text"
                name="city"
                value={formValues.city}
                onChange={handleChange}
                placeholder="Enter city"
                maxLength={100}
                required
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52]"
              />
            </div>

            {/* STATE */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                State
              </label>

              <input
                type="text"
                name="state"
                value={formValues.state}
                onChange={handleChange}
                placeholder="Enter state"
                maxLength={100}
                required
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52]"
              />
            </div>

            {/* POSTAL CODE */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                Postal Code
              </label>

              <input
                type="text"
                name="postalCode"
                value={formValues.postalCode}
                onChange={handleChange}
                placeholder="Enter postal code"
                maxLength={20}
                required
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52]"
              />
            </div>

            {/* COUNTRY */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                Country
              </label>

              <input
                type="text"
                name="country"
                value={formValues.country}
                onChange={handleChange}
                required
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52]"
              />
            </div>

            {/* INSTRUCTIONS */}
            <div>
              <label className="text-[14px] font-semibold mb-1.5 block uppercase text-left">
                {addressFormData.instructions.label}
              </label>

              <input
                type="text"
                name="instructions"
                value={formValues.instructions}
                onChange={handleChange}
                placeholder={addressFormData.instructions.placeholder}
                maxLength={500}
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm bg-white focus:outline-none focus:border-[#2e6b52]"
              />
            </div>

            {/* PHOTO UPLOAD */}
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">

              <h3 className="font-bold text-lg text-gray-900 mb-1">
                {photoUploadData.title}
              </h3>

              <p className="text-xs text-gray-500 mb-4">
                {photoUploadData.subtitle}
              </p>

              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handlePhotoChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={handlePhotoClick}
                className="w-full border border-dashed border-gray-300 rounded-xl p-4 text-sm flex flex-col items-center gap-2 hover:bg-gray-50 hover:border-[#2e6b52] transition-all"
              >
                <Camera
                  size={24}
                  className="text-[#2e6b52]"
                />

                <span className="font-semibold text-gray-700">
                  Add Photo
                </span>

                <span className="text-xs text-gray-400">
                  Upload delivery location photo
                </span>
              </button>

              {photoPreview && (
                <div className="mt-4 relative w-fit">
                  <img
                    src={photoPreview}
                    alt="Delivery location"
                    className="w-28 h-28 object-cover rounded-xl border"
                  />

                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md"
                  >
                    <X size={14} />
                  </button>

                  <p className="text-xs text-gray-500 mt-2 max-w-28 truncate">
                    {selectedPhoto?.name}
                  </p>
                </div>
              )}

              <label className="flex items-start cursor-pointer group mt-5">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => setIsChecked(e.target.checked)}
                  className="sr-only"
                />

                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center border mt-0.5 mr-3 shrink-0 ${
                    isChecked
                      ? "bg-[#2e6b52] border-[#2e6b52]"
                      : "bg-white border-gray-300"
                  }`}
                >
                  {isChecked && (
                    <Check
                      size={14}
                      className="text-white"
                      strokeWidth={3}
                    />
                  )}
                </div>

                <span className="text-xs text-gray-600 leading-relaxed select-none">
                  {photoUploadData.checkboxLabel}
                </span>
              </label>

              {selectedPhoto && (
                <p className="text-xs text-amber-700 mt-3">
                  Photo preview selected. Photo upload is not connected to
                  the backend yet.
                </p>
              )}
            </div>

            {/* SUCCESS MESSAGE */}
            {successMessage && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-3 text-sm">
                {successMessage}
              </div>
            )}

            {/* API ERROR */}
            {apiError && (
              <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
                {apiError}
              </div>
            )}

            {/* SAVE ADDRESS */}
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-[#2e6b52] hover:bg-[#245542] text-white font-bold py-3.5 rounded-xl transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? "Saving Address..." : actions.saveAddress}
            </button>
          </form>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-gray-200 mt-12 py-6 bg-[#fcfaf4]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">

          <div className="mb-4 md:mb-0">
            <span className="font-semibold text-gray-700">
              {footerData.brand}
            </span>

            {" - "}

            {footerData.tagline}
          </div>

          <div className="flex flex-wrap justify-center space-x-4">
            {footerData.links.map((link, index) => (
              <React.Fragment key={index}>
                <a
                  href="#"
                  className="hover:text-gray-800"
                >
                  {link}
                </a>

                {index !== footerData.links.length - 1 && (
                  <span>•</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DeliveryAddress;
