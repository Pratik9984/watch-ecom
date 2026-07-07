"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase/client";
import {
  collection,
  query,
  getDocs,
  doc,
  addDoc,
  setDoc,
  deleteDoc,
  writeBatch
} from "firebase/firestore";
import { Loader2, Plus, Edit2, Trash2, MapPin, Check, X, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  type: "home" | "work" | "other";
  isDefault: boolean;
}

export default function AddressesPage() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  
  // Fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [type, setType] = useState<"home" | "work" | "other">("home");
  const [isDefault, setIsDefault] = useState(false);

  const [isPending, startTransition] = useTransition();

  const fetchAddresses = async () => {
    if (!user) return;
    try {
      setLoading(true);
      if (db && (typeof db.collection === "function" || db.type)) {
        const q = query(collection(db, "users", user.uid, "addresses"));
        const snapshot = await getDocs(q);
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as Address[];
        // Sort: default address first
        list.sort((a, b) => (a.isDefault ? -1 : 1));
        setAddresses(list);
      } else {
        // Local stub data if Firebase is not linked
        setAddresses([]);
      }
    } catch (e) {
      console.error("❌ Error fetching addresses:", e);
      toast.error("Failed to load address book.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [user]);

  const openAddModal = () => {
    setEditingAddress(null);
    setFullName("");
    setPhone("");
    setLine1("");
    setLine2("");
    setLandmark("");
    setCity("");
    setState("");
    setPincode("");
    setType("home");
    setIsDefault(addresses.length === 0); // Default to true if it is the first address
    setIsModalOpen(true);
  };

  const openEditModal = (addr: Address) => {
    setEditingAddress(addr);
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2 || "");
    setLandmark(addr.landmark || "");
    setCity(addr.city);
    setState(addr.state);
    setPincode(addr.pincode);
    setType(addr.type);
    setIsDefault(addr.isDefault);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!fullName || !phone || !line1 || !city || !state || !pincode) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!/^\d{6}$/.test(pincode)) {
      toast.error("Pincode must be exactly 6 digits.");
      return;
    }

    startTransition(async () => {
      try {
        const addressData = {
          fullName,
          phone,
          line1,
          line2: line2 || null,
          landmark: landmark || null,
          city,
          state,
          pincode,
          type,
          isDefault,
        };

        const batch = writeBatch(db);

        // If this address is set as default, set all other user addresses to isDefault = false
        if (isDefault) {
          addresses.forEach((addr) => {
            if (!editingAddress || addr.id !== editingAddress.id) {
              const ref = doc(db, "users", user.uid, "addresses", addr.id);
              batch.update(ref, { isDefault: false });
            }
          });
        }

        if (editingAddress) {
          // Update existing
          const ref = doc(db, "users", user.uid, "addresses", editingAddress.id);
          batch.set(ref, addressData, { merge: true });
          await batch.commit();
          toast.success("Address updated successfully!");
        } else {
          // Add new
          const colRef = collection(db, "users", user.uid, "addresses");
          const newDocRef = doc(colRef); // Generate key
          batch.set(newDocRef, addressData);
          await batch.commit();
          toast.success("Address added successfully!");
        }

        setIsModalOpen(false);
        fetchAddresses();
      } catch (err: any) {
        console.error("❌ Save address failed:", err);
        toast.error("Failed to save address. Please check Firestore permissions.");
      }
    });
  };

  const handleDelete = async (addressId: string, wasDefault: boolean) => {
    if (!user) return;
    if (!confirm("Are you sure you want to delete this address?")) return;

    try {
      const ref = doc(db, "users", user.uid, "addresses", addressId);
      await deleteDoc(ref);
      toast.success("Address deleted.");

      // If we deleted the default, set the next available address as default
      if (wasDefault && addresses.length > 1) {
        const remaining = addresses.filter((a) => a.id !== addressId);
        const nextDefaultRef = doc(db, "users", user.uid, "addresses", remaining[0].id);
        await setDoc(nextDefaultRef, { isDefault: true }, { merge: true });
      }
      
      fetchAddresses();
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to delete address.");
    }
  };

  const handleSetDefault = async (addr: Address) => {
    if (!user || addr.isDefault) return;

    try {
      const batch = writeBatch(db);
      
      // Mark current as default
      const currentRef = doc(db, "users", user.uid, "addresses", addr.id);
      batch.update(currentRef, { isDefault: true });

      // Unmark all others
      addresses.forEach((a) => {
        if (a.id !== addr.id) {
          const otherRef = doc(db, "users", user.uid, "addresses", a.id);
          batch.update(otherRef, { isDefault: false });
        }
      });

      await batch.commit();
      toast.success("Default address updated.");
      fetchAddresses();
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to set default address.");
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
            Address Book
          </h1>
          <p className="mt-1 text-sm text-steel">
            Manage your delivery and billing addresses for quick checkouts.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-md bg-ink hover:bg-black text-white px-4 py-2.5 text-sm font-semibold tracking-wide cursor-pointer transition-colors shrink-0"
        >
          <Plus className="h-4 w-4" /> Add Address
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-steel" />
        </div>
      ) : addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-steel/20 rounded-lg py-16 px-4 text-center">
          <MapPin className="h-10 w-10 text-steel/30 mb-3" />
          <h3 className="text-sm font-bold text-ink">No addresses saved</h3>
          <p className="text-xs text-steel mt-1 max-w-xs">
            Save shipping locations here to speed up checkout on your future orders.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 text-xs font-bold text-ink underline hover:text-black cursor-pointer"
          >
            Add your first address
          </button>
        </div>
      ) : (
        /* Address List Grid */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`border rounded-lg p-5 flex flex-col justify-between bg-white transition-all ${
                addr.isDefault
                  ? "border-ink shadow-2xs"
                  : "border-steel/15 hover:border-steel/30"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="bg-secondary text-ink text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded">
                    {addr.type}
                  </span>
                  {addr.isDefault && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-ink uppercase tracking-wide">
                      <Check className="h-3 w-3 stroke-[3]" /> Default
                    </span>
                  )}
                </div>

                <div className="text-sm space-y-1">
                  <p className="font-bold text-ink">{addr.fullName}</p>
                  <p className="text-steel">{addr.line1}</p>
                  {addr.line2 && <p className="text-steel">{addr.line2}</p>}
                  {addr.landmark && (
                    <p className="text-xs text-steel italic">Landmark: {addr.landmark}</p>
                  )}
                  <p className="text-steel">
                    {addr.city}, {addr.state} - <span className="font-mono font-bold text-ink">{addr.pincode}</span>
                  </p>
                  <p className="text-steel mt-2">Phone: {addr.phone}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 border-t border-steel/5 mt-5 pt-4">
                {!addr.isDefault && (
                  <button
                    onClick={() => handleSetDefault(addr)}
                    className="text-xs font-bold text-steel hover:text-ink cursor-pointer mr-auto"
                  >
                    Set as default
                  </button>
                )}
                <button
                  onClick={() => openEditModal(addr)}
                  className="flex items-center gap-1 text-xs font-bold text-steel hover:text-ink cursor-pointer ml-auto"
                >
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(addr.id, addr.isDefault)}
                  className="flex items-center gap-1 text-xs font-bold text-rust hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-steel/15 bg-white p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between border-b border-steel/10 pb-4 mb-6">
              <h2 className="font-display text-xl font-bold text-ink">
                {editingAddress ? "Edit Shipping Address" : "Add Shipping Address"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-steel hover:text-ink transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                  Full Name *
                </label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-md border border-steel/20 bg-white py-2.5 px-3.5 text-sm text-ink outline-none focus:border-ink"
                  required
                />
              </div>

              {/* Phone and Pincode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="phone" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="10-digit number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-md border border-steel/20 bg-white py-2.5 px-3.5 text-sm text-ink outline-none focus:border-ink"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="pincode" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                    Pincode *
                  </label>
                  <input
                    id="pincode"
                    type="text"
                    maxLength={6}
                    placeholder="600001"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full rounded-md border border-steel/20 bg-white py-2.5 px-3.5 text-sm text-ink outline-none focus:border-ink tracking-[0.1em] font-mono font-bold"
                    required
                  />
                </div>
              </div>

              {/* Address Line 1 */}
              <div>
                <label htmlFor="line1" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                  Flat, House no., Building, Apartment *
                </label>
                <input
                  id="line1"
                  type="text"
                  placeholder="Apartment/House Details"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  className="w-full rounded-md border border-steel/20 bg-white py-2.5 px-3.5 text-sm text-ink outline-none focus:border-ink"
                  required
                />
              </div>

              {/* Address Line 2 */}
              <div>
                <label htmlFor="line2" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                  Area, Street, Sector, Village (Optional)
                </label>
                <input
                  id="line2"
                  type="text"
                  placeholder="Street Address details"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  className="w-full rounded-md border border-steel/20 bg-white py-2.5 px-3.5 text-sm text-ink outline-none focus:border-ink"
                />
              </div>

              {/* Landmark */}
              <div>
                <label htmlFor="landmark" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                  Landmark (Optional)
                </label>
                <input
                  id="landmark"
                  type="text"
                  placeholder="e.g. Near Apollo Hospital"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full rounded-md border border-steel/20 bg-white py-2.5 px-3.5 text-sm text-ink outline-none focus:border-ink"
                />
              </div>

              {/* City and State */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="city" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                    City *
                  </label>
                  <input
                    id="city"
                    type="text"
                    placeholder="Chennai"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-md border border-steel/20 bg-white py-2.5 px-3.5 text-sm text-ink outline-none focus:border-ink"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="state" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                    State *
                  </label>
                  <input
                    id="state"
                    type="text"
                    placeholder="Tamil Nadu"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full rounded-md border border-steel/20 bg-white py-2.5 px-3.5 text-sm text-ink outline-none focus:border-ink"
                    required
                  />
                </div>
              </div>

              {/* Type and Default toggles */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2 border-t border-b border-steel/5">
                <div>
                  <span className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                    Address Type
                  </span>
                  <div className="flex gap-2">
                    {(["home", "work", "other"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setType(t)}
                        className={`px-3 py-1.5 rounded text-xs font-semibold capitalize border cursor-pointer transition-colors ${
                          type === t
                            ? "bg-ink border-ink text-white"
                            : "border-steel/20 text-steel hover:text-ink hover:border-steel/30"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-4 sm:pt-0">
                  <input
                    id="isDefault"
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    disabled={editingAddress?.isDefault} // Cannot unset default directly if it's the only marked default
                    className="h-4 w-4 rounded border-steel/30 text-ink focus:ring-ink cursor-pointer"
                  />
                  <label htmlFor="isDefault" className="text-xs font-semibold text-ink cursor-pointer">
                    Set as default address
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t border-steel/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-md border border-steel/20 hover:bg-secondary text-ink text-sm font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-md bg-ink hover:bg-black text-white text-sm font-semibold tracking-wide cursor-pointer transition-colors disabled:opacity-50"
                >
                  {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
