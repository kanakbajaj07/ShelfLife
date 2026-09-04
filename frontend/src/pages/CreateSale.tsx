import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { createSale } from "../api/salesApi";
import { getAllProducts } from "../api/productApi";
import { useTranslation } from "react-i18next";

interface SaleItem {
    product_id: string;
    quantity: number;
    unit_price: number;
    discount_percent: number;
}

function CreateSale() {
    const { t } = useTranslation();

    const { dbUser } = useAuth();
    const navigate = useNavigate();

    const [products, setProducts] = useState<any[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [saleNumber, setSaleNumber] = useState("");
    const [saleDate, setSaleDate] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [discountAmount, setDiscountAmount] = useState(0);
    const [taxAmount, setTaxAmount] = useState(0);
    const [notes, setNotes] = useState("");

    const [items, setItems] = useState<SaleItem[]>([
        {
            product_id: "",
            quantity: 1,
            unit_price: 0,
            discount_percent: 0
        }
    ]);


    useEffect(() => {

        if (!dbUser?.store_id) return;

        loadProducts();

    }, [dbUser]);


    const loadProducts = async () => {
        const storeId = dbUser?.store_id;
        if (!storeId) return;

        try {

            setLoadingProducts(true);

            const response = await getAllProducts(
                storeId
            );

            console.log("PRODUCTS:", response);

            setProducts(
                response.data || response
            );

        } catch (error) {

            console.error(
                "Error loading products:",
                error
            );

            alert("Failed to load products");

        } finally {

            setLoadingProducts(false);

        }

    };



    const updateItem = (
        index: number,
        field: keyof SaleItem,
        value: string | number
    ) => {

        const updatedItems = [...items];

        updatedItems[index] = {
            ...updatedItems[index],
            [field]: value
        };

        setItems(updatedItems);

    };

    const addItem = () => {

        setItems([
            ...items,
            {
                product_id: "",
                quantity: 1,
                unit_price: 0,
                discount_percent: 0
            }
        ]);

    };


    const removeItem = (index: number) => {

        if (items.length === 1) {
            return;
        }

        setItems(
            items.filter((_, i) => i !== index)
        );

    };


    const calculateItemTotal = (item: SaleItem) => {

        const grossAmount =
            Number(item.quantity) *
            Number(item.unit_price);

        const discount =
            grossAmount *
            (Number(item.discount_percent) / 100);

        return grossAmount - discount;

    };


    const subtotal = items.reduce(
        (sum, item) =>
            sum + calculateItemTotal(item),
        0
    );


    const totalAmount =
        subtotal +
        Number(taxAmount) -
        Number(discountAmount);



    const handleCreateSale = async () => {

        if (!dbUser?.store_id) {

            alert("Store ID not found");

            return;
        }


        if (!saleNumber.trim()) {

            alert("Please enter sale number");

            return;
        }


        if (!saleDate) {

            alert("Please select sale date");

            return;
        }


        if (items.length === 0) {

            alert("Please add at least one product");

            return;
        }



        for (const item of items) {

            if (!item.product_id) {

                alert("Please select a product for every item");

                return;
            }


            if (
                !item.quantity ||
                Number(item.quantity) <= 0
            ) {

                alert("Quantity must be greater than 0");

                return;
            }


            if (
                item.unit_price === undefined ||
                Number(item.unit_price) < 0
            ) {

                alert("Unit price cannot be negative");

                return;
            }

        }


        try {

            setSubmitting(true);


            const saleData = {

                store_id: dbUser.store_id,

                sale_number: saleNumber,

                sale_date: saleDate,

                subtotal: subtotal,

                discount_amount: Number(
                    discountAmount
                ),

                tax_amount: Number(
                    taxAmount
                ),

                total_amount: totalAmount,

                payment_method:
                    paymentMethod || null,

                notes:
                    notes || null,

                items: items.map(item => ({

                    product_id:
                        item.product_id,

                    quantity:
                        Number(item.quantity),

                    unit_price:
                        Number(item.unit_price),

                    discount_percent:
                        Number(
                            item.discount_percent
                        )

                }))

            };


            console.log(
                "CREATE SALE DATA:",
                saleData
            );


            const newSale =
                await createSale(saleData);


            console.log(
                "SALE CREATED:",
                newSale
            );


            alert(
                "Sale created successfully"
            );


            navigate("/sales");


        } catch (error: any) {

            console.error(
                "Create Sale Error:",
                error
            );


            alert(
                error?.response?.data?.message ||
                "Failed to create sale"
            );

        } finally {

            setSubmitting(false);

        }

    };



    if (loadingProducts) {

        return (

            <div className="p-6">

                <p>
                    {t("sales.loadingProducts", "Loading products...")}
                </p>

            </div>

        );

    }

    return (

        <div className="space-y-6">

            {/* Header */}

            <div>

                <h1 className="text-3xl font-bold">
                    {t("sales.createSale", "Create Sale")}
                </h1>

                <p className="text-gray-500 mt-1">
                    {t("sales.createSaleDesc", "Create a new sale transaction")}
                </p>

            </div>


            {/* Sale Information */}

            <div className="bg-white border rounded-lg p-6">

                <h2 className="text-xl font-semibold mb-6">
                    {t("sales.saleInformation", "Sale Information")}
                </h2>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    {/* Sale Number */}

                    <div>

                        <label className="block text-sm font-medium mb-1">
                            {t("sales.saleNumberReq", "Sale Number *")}
                        </label>

                        <input
                            type="text"
                            value={saleNumber}
                            onChange={(e) =>
                                setSaleNumber(
                                    e.target.value
                                )
                            }
                            placeholder="SALE-001"
                            className="w-full border rounded-lg px-3 py-2"
                        />

                    </div>


                    {/* Sale Date */}

                    <div>

                        <label className="block text-sm font-medium mb-1">
                            {t("sales.saleDateReq", "Sale Date *")}
                        </label>

                        <input
                            type="date"
                            value={saleDate}
                            onChange={(e) =>
                                setSaleDate(
                                    e.target.value
                                )
                            }
                            className="w-full border rounded-lg px-3 py-2"
                        />

                    </div>


                    {/* Payment Method */}

                    <div>

                        <label className="block text-sm font-medium mb-1">
                            {t("sales.paymentMethod", "Payment Method")}
                        </label>

                        <select
                            value={paymentMethod}
                            onChange={(e) =>
                                setPaymentMethod(
                                    e.target.value
                                )
                            }
                            className="w-full border rounded-lg px-3 py-2"
                        >

                            <option value="CASH">
                                {t("sales.cash", "Cash")}
                            </option>

                            <option value="UPI">
                                {t("sales.upi", "UPI")}
                            </option>

                            <option value="CARD">
                                {t("sales.card", "Card")}
                            </option>

                            <option value="OTHER">
                                {t("sales.other", "Other")}
                            </option>

                        </select>

                    </div>


                    {/* Notes */}

                    <div>

                        <label className="block text-sm font-medium mb-1">
                            {t("sales.notes", "Notes")}
                        </label>

                        <input
                            type="text"
                            value={notes}
                            onChange={(e) =>
                                setNotes(
                                    e.target.value
                                )
                            }
                            placeholder={t("sales.optionalNotes", "Optional notes")}
                            className="w-full border rounded-lg px-3 py-2"
                        />

                    </div>

                </div>

            </div>


            {/* Sale Items */}

            <div className="bg-white border rounded-lg p-6">

                <div className="flex items-center justify-between mb-6">

                    <h2 className="text-xl font-semibold">
                        {t("sales.saleItems", "Sale Items")}
                    </h2>

                    <button
                        type="button"
                        onClick={addItem}
                        className="px-3 py-2 border rounded-lg hover:bg-gray-50"
                    >
                        {t("sales.addProduct", "+ Add Product")}
                    </button>

                </div>


                <div className="space-y-4">

                    {items.map((item, index) => (

                        <div
                            key={index}
                            className="border rounded-lg p-4 bg-gray-50"
                        >

                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

                                {/* Product */}

                                <div>

                                    <label className="block text-sm font-medium mb-1">
                                        {t("sales.productReq", "Product *")}
                                    </label>

                                    <select
                                        value={
                                            item.product_id
                                        }
                                        onChange={(e) =>
                                            updateItem(
                                                index,
                                                "product_id",
                                                e.target.value
                                            )
                                        }
                                        className="w-full border rounded-lg px-3 py-2 bg-white"
                                    >

                                        <option value="">
                                            {t("sales.selectProduct", "Select Product")}
                                        </option>

                                        {products.map(
                                            (product) => (

                                                <option
                                                    key={
                                                        product.id
                                                    }
                                                    value={
                                                        product.id
                                                    }
                                                >
                                                    {
                                                        product.name
                                                    }
                                                </option>

                                            )
                                        )}

                                    </select>

                                </div>


                                {/* Quantity */}

                                <div>

                                    <label className="block text-sm font-medium mb-1">
                                        {t("sales.quantityReq", "Quantity *")}
                                    </label>

                                    <input
                                        type="number"
                                        min="1"
                                        value={
                                            item.quantity
                                        }
                                        onChange={(e) =>
                                            updateItem(
                                                index,
                                                "quantity",
                                                Number(
                                                    e.target.value
                                                )
                                            )
                                        }
                                        className="w-full border rounded-lg px-3 py-2"
                                    />

                                </div>


                                {/* Unit Price */}

                                <div>

                                    <label className="block text-sm font-medium mb-1">
                                        {t("sales.sellingPriceReq", "Selling Price *")}
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={
                                            item.unit_price
                                        }
                                        onChange={(e) =>
                                            updateItem(
                                                index,
                                                "unit_price",
                                                Number(
                                                    e.target.value
                                                )
                                            )
                                        }
                                        className="w-full border rounded-lg px-3 py-2"
                                    />

                                </div>


                                {/* Discount */}

                                <div>

                                    <label className="block text-sm font-medium mb-1">
                                        {t("sales.discountPercent", "Discount %")}
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={
                                            item.discount_percent
                                        }
                                        onChange={(e) =>
                                            updateItem(
                                                index,
                                                "discount_percent",
                                                Number(
                                                    e.target.value
                                                )
                                            )
                                        }
                                        className="w-full border rounded-lg px-3 py-2"
                                    />

                                </div>


                                {/* Total */}

                                <div>

                                    <label className="block text-sm font-medium mb-1">
                                        {t("sales.total", "Total")}
                                    </label>

                                    <div className="flex items-center justify-between">

                                        <div className="font-semibold py-2">
                                            ₹
                                            {calculateItemTotal(
                                                item
                                            ).toFixed(2)}
                                        </div>

                                        {items.length >
                                            1 && (

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeItem(
                                                        index
                                                    )
                                                }
                                                className="text-red-600 text-sm hover:underline"
                                            >
                                                {t("sales.remove", "Remove")}
                                            </button>

                                        )}

                                    </div>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            </div>


            {/* Summary */}

            <div className="bg-white border rounded-lg p-6">

                <h2 className="text-xl font-semibold mb-5">
                    {t("sales.paymentSummary", "Payment Summary")}
                </h2>


                <div className="max-w-md ml-auto space-y-3">

                    {/* Subtotal */}

                    <div className="flex justify-between">

                        <span className="text-gray-600">
                            {t("sales.subtotal", "Subtotal")}
                        </span>

                        <span>
                            ₹{subtotal.toFixed(2)}
                        </span>

                    </div>


                    {/* Discount */}

                    <div className="flex justify-between items-center">

                        <span className="text-gray-600">
                            {t("sales.discount", "Discount")}
                        </span>

                        <input
                            type="number"
                            min="0"
                            value={discountAmount}
                            onChange={(e) =>
                                setDiscountAmount(
                                    Number(
                                        e.target.value
                                    )
                                )
                            }
                            className="w-32 border rounded-lg px-3 py-2 text-right"
                        />

                    </div>


                    {/* Tax */}

                    <div className="flex justify-between items-center">

                        <span className="text-gray-600">
                            {t("sales.tax", "Tax")}
                        </span>

                        <input
                            type="number"
                            min="0"
                            value={taxAmount}
                            onChange={(e) =>
                                setTaxAmount(
                                    Number(
                                        e.target.value
                                    )
                                )
                            }
                            className="w-32 border rounded-lg px-3 py-2 text-right"
                        />

                    </div>


                    <div className="border-t pt-3 flex justify-between text-xl font-bold">

                        <span>
                            {t("sales.total", "Total")}
                        </span>

                        <span>
                            ₹{totalAmount.toFixed(2)}
                        </span>

                    </div>

                </div>

            </div>


            {/* Buttons */}

            <div className="flex justify-end gap-3">

                <button
                    type="button"
                    onClick={() =>
                        navigate("/sales")
                    }
                    className="px-6 py-2 border rounded-lg hover:bg-gray-50"
                >
                    {t("sales.cancel", "Cancel")}
                </button>


                <button
                    type="button"
                    onClick={handleCreateSale}
                    disabled={submitting}
                    className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
                >

                    {submitting
                        ? t("sales.creating", "Creating...")
                        : t("sales.createSale", "Create Sale")}

                </button>

            </div>

        </div>

    );

}

export default CreateSale;