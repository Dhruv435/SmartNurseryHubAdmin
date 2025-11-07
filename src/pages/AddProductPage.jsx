import { useEffect, useMemo, useRef, useState } from "react";

const PLANT_SUGGESTIONS = [
  "Areca Palm", "Snake Plant", "Money Plant", "Fiddle Leaf Fig", "Monstera Deliciosa",
  "Aloe Vera", "Peace Lily", "Rubber Plant", "Jade Plant", "Spider Plant",
];

const CATEGORY_MAP = {
  Plants: ["Indoor Plants", "Outdoor Plants", "Flowering", "Succulents", "Bonsai"],
  Pots: ["Terracotta", "Ceramic", "Plastic"],
  Accessories: ["Fertilizers", "Soil", "Tools"],
};

// --- iOS 26 Transparent Design Utilities (Adjusted for better spacing) ---
const BLUR_CLASS_CONTAINER = "backdrop-blur-xl bg-white/30 border border-white/50 shadow-3xl";
const BLUR_CLASS_CARD = "backdrop-blur-lg bg-white/40 border border-white/60 shadow-xl";
const INPUT_CLASS = "mt-1 w-full border border-white/70 rounded-xl px-4 py-2 bg-white/70 text-gray-900 shadow-inner transition duration-200 focus:outline-none focus:ring-2 focus:ring-green-700/80 focus:border-green-700/80 placeholder:text-gray-500 disabled:bg-gray-100/50 disabled:text-gray-500 disabled:cursor-not-allowed";
// ----------------------------------------

const FormField = ({ label, children, className = "" }) => (
    // Reduced margin/padding for more compact design
    <div className={`space-y-1 ${className}`}> 
        <label className="block text-sm font-extrabold text-green-900 tracking-wide drop-shadow-sm">{label}</label>
        {children}
    </div>
);

const SectionHeader = ({ icon, title, description }) => (
    <div className="border-b border-white/70 pb-3 mb-5">
        <h3 className="text-xl font-bold text-green-900 flex items-center gap-2 drop-shadow-sm">
            <span className="text-2xl">{icon}</span> {title}
        </h3>
        <p className="text-xs font-medium text-gray-700 mt-1">{description}</p>
    </div>
);

const PremiumInput = (props) => (
    <input {...props} className={INPUT_CLASS} />
);

const PremiumSelect = (props) => (
    <select {...props} className={`${INPUT_CLASS} appearance-none cursor-pointer`} />
);

const PremiumTextarea = (props) => (
    <textarea {...props} className={`${INPUT_CLASS} h-20`} /> 
);

// Utility function to convert File object to Base64 string
const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]); // Only keep the base64 data part
        reader.onerror = (error) => reject(error);
    });
};


function generateSku() {
    const now = new Date();
    const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
    const timePart = now.toTimeString().slice(0, 8).replace(/:/g, '');
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PLT-${datePart}-${timePart}-${randomPart}`;
}

export default function AddProductPage({ editId, onBackToList }) {
    
    // State derivation from prop
    const [isEditMode, setIsEditMode] = useState(false);

    // Basic info
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [subcategory, setSubcategory] = useState("");
    const [price, setPrice] = useState("");
    const [discountPrice, setDiscountPrice] = useState("");
    const [stockQuantity, setStockQuantity] = useState("");
    const [sku, setSku] = useState("");
    const [tags, setTags] = useState("");

    // Media
    const [productImages, setProductImages] = useState([]); // File objects for new uploads
    const [productImagePreviews, setProductImagePreviews] = useState([]); // Base64 strings for display / existing
    const [thumbnailImage, setThumbnailImage] = useState(null); // File object
    const [thumbnailPreview, setThumbnailPreview] = useState(null); // Base64 string for display / existing
    const [arModelFile, setArModelFile] = useState(null);
    const [arModelUrl, setArModelUrl] = useState("");

    // Plant details
    const [plantType, setPlantType] = useState("");
    const [lightRequirement, setLightRequirement] = useState("");
    const [waterRequirement, setWaterRequirement] = useState("");
    const [soilType, setSoilType] = useState("");
    const [fertilizerRecommendation, setFertilizerRecommendation] = useState("");
    const [plantHeightCm, setPlantHeightCm] = useState("");
    const [potIncluded, setPotIncluded] = useState(false);
    const [plantCareTips, setPlantCareTips] = useState("");

    // Subscription
    const [subscriptionAvailable, setSubscriptionAvailable] = useState(false);
    const [subscriptionPrice, setSubscriptionPrice] = useState("");
    const [subscriptionDurationDays, setSubscriptionDurationDays] = useState("");

    // Delivery & settings
    const [deliveryTimeDays, setDeliveryTimeDays] = useState("");
    const [returnPolicy, setReturnPolicy] = useState("");
    const [availabilityStatus, setAvailabilityStatus] = useState("In Stock");
    const [featuredProduct, setFeaturedProduct] = useState(false);

    // UI state
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Suggestion/autocomplete state
    const [showTitleSuggestions, setShowTitleSuggestions] = useState(false);
    const [titleSuggestions, setTitleSuggestions] = useState([]);
    const [showPlantSuggestions, setShowPlantSuggestions] = useState(false);
    const [plantInputValue, setPlantInputValue] = useState("");

    const titleRef = useRef(null);

    const subcategories = useMemo(() => CATEGORY_MAP[category] || [], [category]);

    // Check for edit mode on prop change
    useEffect(() => {
        if (editId) {
            setIsEditMode(true);
            loadPlantData(editId);
        } else {
            setIsEditMode(false);
            resetForm(true); // Reset form and generate new SKU for fresh product
        }
    }, [editId]);

    // Load existing plant data for editing
    async function loadPlantData(id) {
        setLoading(true);
        try {
            const res = await fetch(`http://localhost:5050/api/plants/${id}`);
            const data = await res.json();
            
            if (res.ok) {
                // Populate all fields with existing data
                setTitle(data.title || "");
                setDescription(data.description || "");
                setCategory(data.category || "");
                setSubcategory(data.subcategory || "");
                setPrice(data.price?.toString() || "");
                setDiscountPrice(data.discountPrice?.toString() || "");
                setStockQuantity(data.stock?.toString() || "");
                setSku(data.sku || "");
                setTags(data.tags || "");

                // Media - use existing base64 strings as initial previews
                // IMPORTANT: The backend stores the Base64 part only, the display needs the data URI prefix.
                // We store the raw base64 data to `productImagePreviews` and `thumbnailPreview`
                // and add the prefix only for the `<img>` tag in the JSX.
                setProductImagePreviews(data.images || []);
                setThumbnailPreview(data.thumbnail || null); 
                setArModelUrl(data.arModelUrl || "");

                // Plant details
                setPlantInputValue(data.plantType || "");
                setPlantType(data.plantType || "");
                setLightRequirement(data.lightRequirement || "");
                setWaterRequirement(data.waterRequirement || "");
                setSoilType(data.soilType || "");
                setFertilizerRecommendation(data.fertilizerRecommendation || "");
                setPlantHeightCm(data.plantHeight?.toString() || "");
                // The backend stores "true" / "false" as String
                setPotIncluded(data.potIncluded === "true"); 
                setPlantCareTips(data.plantCareTips || "");

                // Subscription
                setSubscriptionAvailable(data.subscriptionAvailable === "true");
                setSubscriptionPrice(data.subscriptionPrice?.toString() || "");
                setSubscriptionDurationDays(data.subscriptionDuration?.toString() || "");

                // Delivery & settings
                setDeliveryTimeDays(data.deliveryTime?.toString() || "");
                setReturnPolicy(data.returnPolicy || "");
                setAvailabilityStatus(data.availabilityStatus || "In Stock");
                setFeaturedProduct(data.featuredProduct === "true");

                setMessage("✅ Loaded existing product data");
            } else {
                setMessage("❌ Failed to load product data");
            }
        } catch (error) {
            console.error("Error loading plant:", error);
            setMessage("❌ Network error loading product");
        } finally {
            setLoading(false);
        }
    }

    // SKU Auto-Generation Effect (only for new products)
    useEffect(() => {
        if (!isEditMode && !sku) {
            setSku(generateSku());
        }
    }, [sku, isEditMode]);


    // Previews for NEWLY SELECTED product images
    useEffect(() => {
        if (productImages.length === 0) return;
        
        // This effect will only run for *new* file selections (productImages state change)
        let mounted = true;
        const readers = productImages.map((file) => fileToBase64(file));

        Promise.all(readers).then((base64Urls) => {
            if (mounted) {
                 // For now, new file selection completely replaces the existing array, which is simpler for the backend.
                setProductImagePreviews(base64Urls);
            }
        });
        return () => (mounted = false);
    }, [productImages]); // Removed isEditMode from dependency array

    // Thumbnail preview
    useEffect(() => {
        if (!thumbnailImage) return;

        fileToBase64(thumbnailImage).then((base64Url) => {
            setThumbnailPreview(base64Url);
        });
    }, [thumbnailImage]);

    // Title suggestions (existing logic is fine)
    useEffect(() => {
        if (!title) {
            setTitleSuggestions([]);
            return;
        }
        const q = title.toLowerCase();
        const suggestions = PLANT_SUGGESTIONS.filter((p) =>
            p.toLowerCase().includes(q)
        ).slice(0, 6);
        setTitleSuggestions(suggestions);
    }, [title]);

    // Plant name suggestions (existing logic is fine)
    useEffect(() => {
        const q = plantInputValue.toLowerCase();
        setShowPlantSuggestions(Boolean(q) || false); // Corrected: only show if there is input
    }, [plantInputValue]);

    // Handle file change for product images (stores file objects)
    function handleProductImagesChange(e) {
        const files = Array.from(e.target.files || []);
        setProductImages(files); // This triggers the useEffect to generate base64 previews
    }

    // Handle file change for thumbnail (stores file object)
    function handleThumbnailChange(e) {
        const f = e.target.files?.[0] || null;
        setThumbnailImage(f); // This triggers the useEffect to generate base64 preview
        
        // If user clears the input via a second click, revert to existing thumbnail in edit mode.
        if (!f && isEditMode) {
             // In edit mode, we want to keep the old thumbnail (which is stored in thumbnailPreview)
             // and set the thumbnailImage to null so it's not sent to the backend.
        } else if (!f) {
            // In add mode, clear the preview
            setThumbnailPreview(null);
        }
    }

    function handleArModelFileChange(e) {
        const f = e.target.files?.[0] || null;
        setArModelFile(f);
        if (f) {
            setArModelUrl(""); // Clear URL if file is selected
        }
    }

    function removeProductImage(index) {
        // Remove from the preview array (which contains Base64 strings)
        setProductImagePreviews((prev) => prev.filter((_, i) => i !== index));

        // Also remove the corresponding File object, if it was one of the newly staged files
        if (productImages.length > 0) {
            setProductImages((prev) => prev.filter((_, i) => i !== index));
        }
    }

    // build and submit JSON data with Base64 images
    async function handleSave(e) {
        e?.preventDefault?.();

        if (!title.trim()) {
            setMessage("⚠️ Product Title is required");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            // --- 1. Prepare Base64 Data for Submission ---
            let finalImages = [...productImagePreviews];
            let finalThumbnail = thumbnailPreview;
            
            // NOTE: If new files were selected, the useEffects would have already updated 
            // `productImagePreviews` and `thumbnailPreview` with the new base64 data.
            // If the user is in EDIT mode and only changes text fields, 
            // `productImagePreviews` and `thumbnailPreview` already hold the existing Base64 strings loaded from `loadPlantData`.

            // --- 2. Construct the Payload ---
            const payload = {
                // Basic
                title: title.trim(),
                description: description,
                category: category,
                subcategory: subcategory,
                price: price || "0",
                discountPrice: discountPrice || "0",
                stock: stockQuantity || "0",
                sku: sku,
                tags: tags,

                // Media (Base64 strings)
                images: finalImages,
                thumbnail: finalThumbnail,
                arModelUrl: arModelUrl,
                // Note: arModelFile is not handled here, a production server would need
                // to upload this to cloud storage like S3 and set arModelUrl.
                // For this project's scope, we only allow AR Model via URL.

                // Plant details
                plantType: plantType,
                lightRequirement: lightRequirement,
                waterRequirement: waterRequirement,
                soilType: soilType,
                fertilizerRecommendation: fertilizerRecommendation,
                plantHeight: plantHeightCm || "0",
                potIncluded: potIncluded ? "true" : "false",
                plantCareTips: plantCareTips,

                // Subscription
                subscriptionAvailable: subscriptionAvailable ? "true" : "false",
                subscriptionPrice: subscriptionPrice || "0",
                subscriptionDuration: subscriptionDurationDays || "0",

                // Delivery & settings
                deliveryTime: deliveryTimeDays || "0",
                returnPolicy: returnPolicy,
                availabilityStatus: availabilityStatus,
                featuredProduct: featuredProduct ? "true" : "false",
            };


            const url = isEditMode 
                ? `http://localhost:5050/api/plants/${editId}`
                : "http://localhost:5050/api/plants";
            
            const method = isEditMode ? "PUT" : "POST";

            const res = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload), // Send as JSON with Base64 data
            });

            const data = await res.json();
            if (res.ok) {
                setMessage(`✅ Product ${isEditMode ? 'Updated' : 'Saved'} successfully!`);
                if (!isEditMode) {
                    resetForm(true);
                }
                // Use the prop function to switch back to the list page
                setTimeout(() => {
                    onBackToList();
                }, 1500);
            } else {
                setMessage(`❌ Failed to save product: ${data.message || "Server error"}`);
            }
        } catch (err) {
            console.error(err);
            setMessage("❌ Network or server error. Check console for details.");
        } finally {
            setLoading(false);
        }
    }

    function resetForm(shouldGenerateSku = false) {
        setTitle("");
        setDescription("");
        setCategory("");
        setSubcategory("");
        setPrice("");
        setDiscountPrice("");
        setStockQuantity("");
        setSku(shouldGenerateSku ? generateSku() : "");
        setTags("");
        setProductImages([]);
        setProductImagePreviews([]);
        setThumbnailImage(null);
        setThumbnailPreview(null);
        setArModelFile(null);
        setArModelUrl("");
        setPlantType("");
        setPlantInputValue("");
        setLightRequirement("");
        setWaterRequirement("");
        setSoilType("");
        setFertilizerRecommendation("");
        setPlantHeightCm("");
        setPotIncluded(false);
        setPlantCareTips("");
        setSubscriptionAvailable(false);
        setSubscriptionPrice("");
        setSubscriptionDurationDays("");
        setDeliveryTimeDays("");
        setReturnPolicy("");
        setAvailabilityStatus("In Stock");
        setFeaturedProduct(false);
        setMessage("");
    }

    function handleCancel() {
        if (window.confirm("Are you sure you want to cancel? All unsaved changes will be lost.")) {
            onBackToList(); // Use the prop function to switch back to the list page
        }
    }

    // UI small helpers
    function suggestionClick(s) {
        setTitle(s);
        setShowTitleSuggestions(false);
        titleRef.current?.focus();
    }

    function plantSuggestionClick(s) {
        setPlantInputValue(s);
        setPlantType(s);
        setShowPlantSuggestions(false);
    }

    return (
        <div className="py-8 px-4 flex justify-center"> {/* Adjusted padding */}
            <form
                onSubmit={handleSave}
                // Reduced max-w and padding
                className={`w-full max-w-6xl rounded-3xl p-8 space-y-8 transition-all ${BLUR_CLASS_CONTAINER}`} 
            >
                <div className="flex items-center justify-between border-b border-white/70 pb-4 mb-4"> {/* Adjusted padding */}
                    <h2 className="text-3xl font-extrabold text-green-800 drop-shadow-lg"> {/* Reduced text size */}
                        {isEditMode ? "✏️ Edit Product" : "🌿 Add New Product"}
                    </h2>
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="px-4 py-1.5 text-green-900 font-bold transition hover:text-green-700 hover:scale-105 active:scale-95 text-sm" // Reduced button size
                    >
                        ← Back to List
                    </button>
                </div>

                {/* Message Display */}
                {message && (
                    <div className={`px-4 py-2 rounded-xl font-bold text-center text-sm animate-pulse ${ // Reduced message size
                        message.startsWith("✅") 
                            ? "bg-green-100/70 text-green-800 border border-green-300 shadow-md" 
                            : "bg-red-100/70 text-red-800 border border-red-300 shadow-md"
                    }`}>
                        {message}
                    </div>
                )}


                {/* Basic Information */}
                <div className={`p-6 rounded-2xl ${BLUR_CLASS_CARD}`}> {/* Reduced padding */}
                    <SectionHeader icon="🧩" title="Basic Information" description="Product title, description, pricing, and category." />
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-x-6 gap-y-4"> {/* Compact grid and spacing */}
                        {/* Title with Suggestions */}
                        <FormField label="Product Title" className="relative md:col-span-2">
                            <PremiumInput
                                ref={titleRef}
                                value={title}
                                onChange={(e) => {
                                    setTitle(e.target.value);
                                    setShowTitleSuggestions(true);
                                }}
                                onFocus={() => setShowTitleSuggestions(true)}
                                onBlur={() => setTimeout(() => setShowTitleSuggestions(false), 150)}
                                placeholder="Ex: Areca Palm - Medium"
                            />
                            {showTitleSuggestions && titleSuggestions.length > 0 && (
                                <ul className={`absolute z-20 rounded-xl mt-1 w-full max-h-40 overflow-auto shadow-xl ${BLUR_CLASS_CARD}`}>
                                    {titleSuggestions.map((s) => (
                                        <li
                                            key={s}
                                            onMouseDown={() => suggestionClick(s)}
                                            className="px-3 py-1.5 hover:bg-white/70 cursor-pointer text-gray-800 text-sm transition duration-100 border-b border-white/50 last:border-b-0" // Reduced padding/size
                                        >
                                            {s}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </FormField>

                        <FormField label={isEditMode ? "SKU" : "SKU (Auto Generated)"}>
                            <PremiumInput
                                value={sku}
                                disabled={!isEditMode}
                                onChange={isEditMode ? (e) => setSku(e.target.value) : undefined}
                                placeholder="Auto generating..."
                            />
                        </FormField>

                        <FormField label="Stock Quantity">
                            <PremiumInput
                                type="number"
                                value={stockQuantity}
                                onChange={(e) => setStockQuantity(e.target.value)}
                                placeholder="100"
                            />
                        </FormField>

                        <FormField label="Category">
                            <PremiumSelect
                                value={category}
                                onChange={(e) => {
                                    setCategory(e.target.value);
                                    setSubcategory("");
                                }}
                            >
                                <option value="" disabled>Select category</option>
                                {Object.keys(CATEGORY_MAP).map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </PremiumSelect>
                        </FormField>

                        <FormField label="Subcategory">
                            <PremiumSelect
                                value={subcategory}
                                onChange={(e) => setSubcategory(e.target.value)}
                                disabled={!category}
                            >
                                <option value="" disabled>Select subcategory</option>
                                {subcategories.map((sc) => (
                                    <option key={sc} value={sc}>{sc}</option>
                                ))}
                            </PremiumSelect>
                        </FormField>

                        <FormField label="Price (₹)">
                            <PremiumInput
                                type="number"
                                step="0.01"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="0.00"
                            />
                        </FormField>

                        <FormField label="Discount Price (₹)">
                            <PremiumInput
                                type="number"
                                step="0.01"
                                value={discountPrice}
                                onChange={(e) => setDiscountPrice(e.target.value)}
                                placeholder="0.00"
                            />
                        </FormField>

                        <FormField label="Tags / Keywords (comma separated)" className="md:col-span-4">
                            <PremiumInput
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="money plant, indoor, air purifier"
                            />
                        </FormField>
                        
                        <FormField label="Description" className="md:col-span-4">
                            <PremiumTextarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Short description for product..."
                            />
                        </FormField>
                    </div>
                </div>

                {/* Media & AR */}
                <div className={`p-6 rounded-2xl ${BLUR_CLASS_CARD}`}>
                    <SectionHeader icon="🖼️" title="Media & AR" description="Upload product images, thumbnail, and AR model files." />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                        <FormField label="Product Images (multiple)" className="md:col-span-2">
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleProductImagesChange}
                                className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-green-300/70 file:text-green-900 hover:file:bg-green-400/80 transition"
                            />
                            <div className="mt-3 grid grid-cols-5 gap-3"> {/* Smaller grid for previews */}
                                {productImagePreviews.map((base64Data, i) => (
                                    <div key={i} className="relative aspect-square group">
                                        {/* Prefix base64 string with data URI scheme for display */}
                                        <img 
                                            src={`data:image/png;base64,${base64Data}`} 
                                            alt={`preview ${i}`} 
                                            className="w-full h-full object-cover rounded-lg border border-white/70 shadow-md" 
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeProductImage(i)}
                                            className="absolute -top-2 -right-2 bg-red-600/90 text-white rounded-full p-0.5 w-5 h-5 flex items-center justify-center shadow-lg text-xs font-bold opacity-0 group-hover:opacity-100 transition duration-300 hover:bg-red-700/90" // Smaller delete button
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </FormField>

                        <FormField label="Thumbnail Image (single)">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleThumbnailChange}
                                className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-green-300/70 file:text-green-900 hover:file:bg-green-400/80 transition"
                            />
                            {thumbnailPreview && (
                                <img 
                                    src={`data:image/png;base64,${thumbnailPreview}`} // Prefix base64 string for display
                                    alt="thumb" 
                                    className="mt-3 w-24 h-24 object-cover rounded-xl shadow-lg border border-white/70" // Smaller preview
                                />
                            )}
                        </FormField>

                        <FormField label="AR Model (URL)" className="md:col-span-1">
                            {/* Simplified AR Model to only allow URL, to keep backend clean of file uploads */}
                            <PremiumInput
                                value={arModelUrl}
                                onChange={(e) => setArModelUrl(e.target.value)}
                                placeholder="https://example.com/model.glb"
                            />
                            <p className="text-xs text-gray-700 mt-1">Preferred formats: .glb, .gltf, .usdz. Enter a URL.</p>
                        </FormField>
                    </div>
                </div>

                {/* Plant Details */}
                <div className={`p-6 rounded-2xl ${BLUR_CLASS_CARD}`}>
                    <SectionHeader icon="🌱" title="Plant Details" description="Specific care and characteristics for the plant." />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4">
                        {/* Plant Name with Suggestions */}
                        <FormField label="Plant Name" className="relative">
                            <PremiumInput
                                value={plantInputValue}
                                onChange={(e) => {
                                    setPlantInputValue(e.target.value);
                                    setShowPlantSuggestions(true);
                                }}
                                onFocus={() => setShowPlantSuggestions(true)}
                                onBlur={() => setTimeout(() => setShowPlantSuggestions(false), 150)}
                                placeholder="e.g., Money Plant"
                            />
                            {showPlantSuggestions && (
                                <ul className={`absolute z-20 rounded-xl mt-1 w-full max-h-40 overflow-auto shadow-xl ${BLUR_CLASS_CARD}`}>
                                    {PLANT_SUGGESTIONS.filter(s => s.toLowerCase().includes(plantInputValue.toLowerCase())).map((s) => (
                                        <li
                                            key={s}
                                            onMouseDown={() => plantSuggestionClick(s)}
                                            className="px-3 py-1.5 hover:bg-white/70 cursor-pointer text-gray-800 text-sm transition duration-100 border-b border-white/50 last:border-b-0"
                                        >
                                            {s}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </FormField>

                        <FormField label="Plant Type">
                            <PremiumSelect value={plantType} onChange={(e) => setPlantType(e.target.value)}>
                                <option value="" disabled>Select</option>
                                <option>Indoor</option>
                                <option>Outdoor</option>
                                <option>Flowering</option>
                                <option>Succulent</option>
                                <option>Bonsai</option>
                            </PremiumSelect>
                        </FormField>

                        <FormField label="Light Requirement">
                            <PremiumSelect value={lightRequirement} onChange={(e) => setLightRequirement(e.target.value)}>
                                <option value="" disabled>Select</option>
                                <option>Full Sun</option>
                                <option>Partial Shade</option>
                                <option>Low Light</option>
                            </PremiumSelect>
                        </FormField>

                        <FormField label="Water Requirement">
                            <PremiumSelect value={waterRequirement} onChange={(e) => setWaterRequirement(e.target.value)}>
                                <option value="" disabled>Select</option>
                                <option>Daily</option>
                                <option>Weekly</option>
                                <option>Low</option>
                                <option>Moderate</option>
                            </PremiumSelect>
                        </FormField>

                        <FormField label="Soil Type">
                            <PremiumInput value={soilType} onChange={(e) => setSoilType(e.target.value)} placeholder="Potting Mix, Sandy, Loam" />
                        </FormField>

                        <FormField label="Fertilizer Rec.">
                            <PremiumInput value={fertilizerRecommendation} onChange={(e) => setFertilizerRecommendation(e.target.value)} placeholder="e.g., Monthly NPK" />
                        </FormField>

                        <FormField label="Plant Height (cm)">
                            <PremiumInput type="number" value={plantHeightCm} onChange={(e) => setPlantHeightCm(e.target.value)} placeholder="0" />
                        </FormField>

                        <FormField label="Pot Included" className="pt-2">
                            <div className="flex items-center gap-6 mt-1 h-full">
                                <label className="inline-flex items-center gap-2 text-gray-800 font-medium cursor-pointer text-sm"> {/* Reduced text size */}
                                    <input type="radio" name="pot_included" checked={potIncluded === true} onChange={() => setPotIncluded(true)} className="form-radio h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 bg-white/70" />
                                    Yes
                                </label>
                                <label className="inline-flex items-center gap-2 text-gray-800 font-medium cursor-pointer text-sm">
                                    <input type="radio" name="pot_included" checked={potIncluded === false} onChange={() => setPotIncluded(false)} className="form-radio h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 bg-white/70" />
                                    No
                                </label>
                            </div>
                        </FormField>

                        <FormField label="Plant Care Tips" className="md:col-span-4">
                            <PremiumTextarea value={plantCareTips} onChange={(e) => setPlantCareTips(e.target.value)} placeholder="Detailed care instructions..." />
                        </FormField>
                    </div>
                </div>

                {/* Subscription & Delivery */}
                <div className={`p-6 rounded-2xl ${BLUR_CLASS_CARD}`}>
                    <SectionHeader icon="🚚" title="Subscription & Delivery" description="Manage subscription options and shipping settings." />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4">
                        <FormField label="Subscription Available">
                            <PremiumSelect value={subscriptionAvailable ? "yes" : "no"} onChange={(e) => setSubscriptionAvailable(e.target.value === "yes")}>
                                <option value="no">No</option>
                                <option value="yes">Yes</option>
                            </PremiumSelect>
                        </FormField>

                        <FormField label="Subscription Price (₹)">
                            <PremiumInput type="number" value={subscriptionPrice} onChange={(e) => setSubscriptionPrice(e.target.value)} placeholder="0.00" disabled={!subscriptionAvailable} className={!subscriptionAvailable ? 'bg-gray-100/50 cursor-not-allowed' : ''} />
                        </FormField>

                        <FormField label="Duration (Days)">
                            <PremiumInput type="number" value={subscriptionDurationDays} onChange={(e) => setSubscriptionDurationDays(e.target.value)} placeholder="30" disabled={!subscriptionAvailable} className={!subscriptionAvailable ? 'bg-gray-100/50 cursor-not-allowed' : ''} />
                        </FormField>

                        <FormField label="Delivery Time (Days)">
                            <PremiumInput type="number" value={deliveryTimeDays} onChange={(e) => setDeliveryTimeDays(e.target.value)} placeholder="3-5" />
                        </FormField>

                        <FormField label="Availability Status">
                            <PremiumSelect value={availabilityStatus} onChange={(e) => setAvailabilityStatus(e.target.value)}>
                                <option>In Stock</option>
                                <option>Out of Stock</option>
                                <option>Coming Soon</option>
                            </PremiumSelect>
                        </FormField>

                        <FormField label="Featured Product">
                            <PremiumSelect value={featuredProduct ? "yes" : "no"} onChange={(e) => setFeaturedProduct(e.target.value === "yes")}>
                                <option value="no">No</option>
                                <option value="yes">Yes</option>
                            </PremiumSelect>
                        </FormField>
                        
                        <FormField label="Return Policy" className="col-span-2">
                            <PremiumInput value={returnPolicy} onChange={(e) => setReturnPolicy(e.target.value)} placeholder="e.g., 7 Days, Non-returnable" />
                        </FormField>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-white/70">
                    <div className="text-sm">
                        {message && (
                            <span className={`font-bold ${message.startsWith("✅") ? "text-green-800" : "text-red-600"}`}>
                                {message}
                            </span>
                        )}
                    </div>

                    <div className="flex gap-3 mt-4 sm:mt-0"> {/* Reduced gap and margin */}
                        {/* Cancel/Back Button */}
                        <button
                            type="button"
                            onClick={handleCancel}
                            className={`px-6 py-2 rounded-xl text-green-900 bg-white/70 hover:bg-white/90 transition duration-150 shadow-md font-bold border border-white/70 hover:shadow-lg active:scale-95 text-sm`}
                        >
                            {isEditMode ? "Cancel Edit" : "Back / Cancel"}
                        </button>

                        {!isEditMode && (
                            <button
                                type="button"
                                onClick={() => resetForm(true)}
                                className={`px-6 py-2 rounded-xl text-green-900 bg-white/70 hover:bg-white/90 transition duration-150 shadow-md font-bold border border-white/70 hover:shadow-lg active:scale-95 text-sm`}
                            >
                                Reset Form
                            </button>
                        )}
                        
                        {/* Save Button with Animation */}
                        <button
                            type="submit"
                            disabled={loading}
                            className={`px-8 py-2 rounded-xl text-white font-bold transition duration-300 shadow-lg transform hover:scale-[1.03] active:scale-95 text-sm ${
                                loading
                                    ? "bg-green-400/80 cursor-not-allowed"
                                    : "bg-green-700 hover:bg-green-800 shadow-green-600/50"
                            }`}
                        >
                            {loading ? "Saving..." : isEditMode ? "Update Product" : "Save Product"}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}