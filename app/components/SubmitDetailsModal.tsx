"use client";

import { useState, useEffect } from "react";
import { jobsService } from "../../services/jobs";
import { profileService } from "../../services/profile";
import {
  X,
  User,
  MapPin,
  Phone,
  CreditCard,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { toast } from "./Toast";

export interface CandidateDetailsFormData {
  // Personal Details
  firstName: string;
  lastName: string;
  middleName: string;
  dateOfBirth: string;
  age: string;
  gender: string;
  maritalStatus: string;
  bloodGroup: string;
  fathersName: string;
  mothersName: string;
  occupation: string;

  // Address Details
  country: string;
  state: string;
  city: string;
  zipCode: string;
  buildingNo: string;
  street: string;

  // Contact Details
  email: string;
  secondaryEmail: string;
  phone: string;
  emergencyContact: string;
  emergencyPhone: string;
  relationship: string;

  // Bank & ID Details
  idType1: string;
  idNo1: string;
  idType2: string;
  idNo2: string;
  taxId: string;
  bankName: string;
  accountNo: string;
  ifscSwift: string;
  branch: string;
}

interface SubmitDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string;
  onSuccess?: (formData: CandidateDetailsFormData) => void | Promise<void>;
}

const initialFormState: CandidateDetailsFormData = {
  firstName: "",
  lastName: "",
  middleName: "",
  dateOfBirth: "",
  age: "",
  gender: "",
  maritalStatus: "",
  bloodGroup: "",
  fathersName: "",
  mothersName: "",
  occupation: "",

  country: "",
  state: "",
  city: "",
  zipCode: "",
  buildingNo: "",
  street: "",

  email: "",
  secondaryEmail: "",
  phone: "",
  emergencyContact: "",
  emergencyPhone: "",
  relationship: "",

  idType1: "",
  idNo1: "",
  idType2: "",
  idNo2: "",
  taxId: "",
  bankName: "",
  accountNo: "",
  ifscSwift: "",
  branch: "",
};

const labelClass =
  "mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400";

const inputBaseClass =
  "h-10 w-full rounded-lg border bg-white px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none transition focus:ring-2 focus:ring-[#2f54eb]/20 dark:bg-[#1f1f23] dark:text-white dark:placeholder:text-slate-500";

const inputNormalClass = `${inputBaseClass} border-slate-200 focus:border-[#2f54eb] dark:border-slate-700`;
const inputErrorClass = `${inputBaseClass} border-rose-400 focus:border-rose-500`;

export default function SubmitDetailsModal({
  isOpen,
  onClose,
  applicationId,
  onSuccess,
}: SubmitDetailsModalProps) {
  const [formData, setFormData] = useState<CandidateDetailsFormData>(initialFormState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setFormData(initialFormState);
  }, [isOpen, applicationId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (field: keyof CandidateDetailsFormData, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };

      // Auto-compute age when dateOfBirth is selected
      if (field === "dateOfBirth" && value) {
        const dob = new Date(value);
        if (!isNaN(dob.getTime())) {
          const today = new Date();
          let age = today.getFullYear() - dob.getFullYear();
          const m = today.getMonth() - dob.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
            age--;
          }
          if (age >= 0 && age < 120) {
            updated.age = String(age);
          }
        }
      }

      return updated;
    });

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      errs.firstName = "First name is required.";
    }
    if (!formData.lastName.trim()) {
      errs.lastName = "Last name is required.";
    }
    if (!formData.dateOfBirth.trim()) {
      errs.dateOfBirth = "Date of birth is required.";
    }
    if (!formData.gender.trim()) {
      errs.gender = "Please select gender.";
    }
    if (!formData.email.trim()) {
      errs.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Missing Required Fields", "Please fill in all required fields marked with *.");
      return;
    }

    setSubmitting(true);
    try {
      const addressLine1 = [formData.buildingNo.trim(), formData.street.trim()]
        .filter(Boolean)
        .join(", ");

      await profileService.updateProfile(
        {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          middleName: formData.middleName.trim() || undefined,
          name: [formData.firstName.trim(), formData.middleName.trim(), formData.lastName.trim()]
            .filter(Boolean)
            .join(" "),
          dateOfBirth: formData.dateOfBirth.trim() || undefined,
          age: formData.age.trim() || undefined,
          gender: formData.gender.trim() || undefined,
          maritalStatus: formData.maritalStatus.trim() || undefined,
          bloodGroup: formData.bloodGroup.trim() || undefined,
          fathersName: formData.fathersName.trim() || undefined,
          mothersName: formData.mothersName.trim() || undefined,
          occupation: formData.occupation.trim() || undefined,
          email: formData.email.trim(),
          secondaryEmail: formData.secondaryEmail.trim() || undefined,
          contactNumber: formData.phone.trim() || undefined,
          emergencyContact: formData.emergencyContact.trim() || undefined,
          emergencyPhone: formData.emergencyPhone.trim() || undefined,
          relationship: formData.relationship.trim() || undefined,
          addressLine1: addressLine1 || undefined,
          buildingNo: formData.buildingNo.trim() || undefined,
          street: formData.street.trim() || undefined,
          city: formData.city.trim() || undefined,
          state: formData.state.trim() || undefined,
          country: formData.country.trim() || undefined,
          postalCode: formData.zipCode.trim() || undefined,
          idType1: formData.idType1.trim() || undefined,
          idNo1: formData.idNo1.trim() || undefined,
          idType2: formData.idType2.trim() || undefined,
          idNo2: formData.idNo2.trim() || undefined,
          taxId: formData.taxId.trim() || undefined,
          bankName: formData.bankName.trim() || undefined,
          accountNo: formData.accountNo.trim() || undefined,
          ifscSwift: formData.ifscSwift.trim() || undefined,
          branch: formData.branch.trim() || undefined,
        },
        true
      );

      await jobsService.respondOffer(applicationId, true);

      if (typeof window !== "undefined") {
        localStorage.setItem(
          `candidate_submitted_details_${applicationId}`,
          JSON.stringify(formData)
        );
      }

      if (onSuccess) {
        await onSuccess(formData);
      }

      toast.success(
        "Offer Accepted & Details Submitted",
        "Your offer has been accepted and your details have been saved."
      );
      onClose();
    } catch (err: any) {
      toast.error(
        "Offer Acceptance Failed",
        err?.message || "Could not accept the offer. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-6 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#f8f9fc] shadow-2xl dark:border-slate-800 dark:bg-[#121215]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-[#18181b]">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Accept Offer &amp; Submit Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Complete your personal, address, contact, and bank/ID details to accept the offer
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            {/* 1. PERSONAL DETAILS */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#18181b]">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <User className="h-4 w-4 text-[#2f54eb]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Personal Details
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={labelClass}>
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleChange("firstName", e.target.value)}
                    placeholder="Enter first name"
                    className={errors.firstName ? inputErrorClass : inputNormalClass}
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-[11px] font-medium text-rose-500">{errors.firstName}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>
                    Last Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleChange("lastName", e.target.value)}
                    placeholder="Enter last name"
                    className={errors.lastName ? inputErrorClass : inputNormalClass}
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-[11px] font-medium text-rose-500">{errors.lastName}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Middle Name</label>
                  <input
                    type="text"
                    value={formData.middleName}
                    onChange={(e) => handleChange("middleName", e.target.value)}
                    placeholder="Enter middle name"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Date of Birth <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                    className={errors.dateOfBirth ? inputErrorClass : inputNormalClass}
                  />
                  {errors.dateOfBirth && (
                    <p className="mt-1 text-[11px] font-medium text-rose-500">{errors.dateOfBirth}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Age</label>
                  <input
                    type="text"
                    value={formData.age}
                    onChange={(e) => handleChange("age", e.target.value)}
                    placeholder="Enter age"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Gender <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleChange("gender", e.target.value)}
                    className={errors.gender ? inputErrorClass : inputNormalClass}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                  {errors.gender && (
                    <p className="mt-1 text-[11px] font-medium text-rose-500">{errors.gender}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Marital Status</label>
                  <input
                    type="text"
                    value={formData.maritalStatus}
                    onChange={(e) => handleChange("maritalStatus", e.target.value)}
                    placeholder="Enter marital status"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Blood Group</label>
                  <input
                    type="text"
                    value={formData.bloodGroup}
                    onChange={(e) => handleChange("bloodGroup", e.target.value)}
                    placeholder="Enter blood group"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Father&apos;s Name</label>
                  <input
                    type="text"
                    value={formData.fathersName}
                    onChange={(e) => handleChange("fathersName", e.target.value)}
                    placeholder="Enter father's name"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Mother&apos;s Name</label>
                  <input
                    type="text"
                    value={formData.mothersName}
                    onChange={(e) => handleChange("mothersName", e.target.value)}
                    placeholder="Enter mother's name"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Occupation</label>
                  <input
                    type="text"
                    value={formData.occupation}
                    onChange={(e) => handleChange("occupation", e.target.value)}
                    placeholder="Enter occupation"
                    className={inputNormalClass}
                  />
                </div>
              </div>
            </section>

            {/* 2. ADDRESS DETAILS */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#18181b]">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <MapPin className="h-4 w-4 text-[#2f54eb]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Address Details
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={labelClass}>Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => handleChange("country", e.target.value)}
                    placeholder="Enter country"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => handleChange("state", e.target.value)}
                    placeholder="Enter state"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                    placeholder="Enter city"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Zip Code</label>
                  <input
                    type="text"
                    value={formData.zipCode}
                    onChange={(e) => handleChange("zipCode", e.target.value)}
                    placeholder="Enter zip code"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Building No.</label>
                  <input
                    type="text"
                    value={formData.buildingNo}
                    onChange={(e) => handleChange("buildingNo", e.target.value)}
                    placeholder="Enter building no."
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Street</label>
                  <input
                    type="text"
                    value={formData.street}
                    onChange={(e) => handleChange("street", e.target.value)}
                    placeholder="Enter street"
                    className={inputNormalClass}
                  />
                </div>
              </div>
            </section>

            {/* 3. CONTACT DETAILS */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#18181b]">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <Phone className="h-4 w-4 text-[#2f54eb]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Contact Details
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={labelClass}>
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="Enter email"
                    className={errors.email ? inputErrorClass : inputNormalClass}
                  />
                  {errors.email && (
                    <p className="mt-1 text-[11px] font-medium text-rose-500">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Secondary Email</label>
                  <input
                    type="email"
                    value={formData.secondaryEmail}
                    onChange={(e) => handleChange("secondaryEmail", e.target.value)}
                    placeholder="Enter secondary email"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="Enter phone"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Emergency Contact</label>
                  <input
                    type="text"
                    value={formData.emergencyContact}
                    onChange={(e) => handleChange("emergencyContact", e.target.value)}
                    placeholder="Enter emergency contact"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Emergency Phone</label>
                  <input
                    type="tel"
                    value={formData.emergencyPhone}
                    onChange={(e) => handleChange("emergencyPhone", e.target.value)}
                    placeholder="Enter emergency phone"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Relationship</label>
                  <input
                    type="text"
                    value={formData.relationship}
                    onChange={(e) => handleChange("relationship", e.target.value)}
                    placeholder="Enter relationship"
                    className={inputNormalClass}
                  />
                </div>
              </div>
            </section>

            {/* 4. BANK & ID DETAILS */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#18181b]">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <CreditCard className="h-4 w-4 text-[#2f54eb]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Bank &amp; ID Details
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={labelClass}>ID Type 1</label>
                  <input
                    type="text"
                    value={formData.idType1}
                    onChange={(e) => handleChange("idType1", e.target.value)}
                    placeholder="e.g. Passport / National ID"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>ID No. 1</label>
                  <input
                    type="text"
                    value={formData.idNo1}
                    onChange={(e) => handleChange("idNo1", e.target.value)}
                    placeholder="Enter id no. 1"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>ID Type 2</label>
                  <input
                    type="text"
                    value={formData.idType2}
                    onChange={(e) => handleChange("idType2", e.target.value)}
                    placeholder="e.g. Driver License / PAN"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>ID No. 2</label>
                  <input
                    type="text"
                    value={formData.idNo2}
                    onChange={(e) => handleChange("idNo2", e.target.value)}
                    placeholder="Enter id no. 2"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Tax ID</label>
                  <input
                    type="text"
                    value={formData.taxId}
                    onChange={(e) => handleChange("taxId", e.target.value)}
                    placeholder="Enter tax id"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Bank Name</label>
                  <input
                    type="text"
                    value={formData.bankName}
                    onChange={(e) => handleChange("bankName", e.target.value)}
                    placeholder="Enter bank name"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Account No.</label>
                  <input
                    type="text"
                    value={formData.accountNo}
                    onChange={(e) => handleChange("accountNo", e.target.value)}
                    placeholder="Enter account no."
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>IFSC / SWIFT</label>
                  <input
                    type="text"
                    value={formData.ifscSwift}
                    onChange={(e) => handleChange("ifscSwift", e.target.value)}
                    placeholder="Enter ifsc / swift"
                    className={inputNormalClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Branch</label>
                  <input
                    type="text"
                    value={formData.branch}
                    onChange={(e) => handleChange("branch", e.target.value)}
                    placeholder="Enter branch"
                    className={inputNormalClass}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Modal Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-[#18181b]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-10 rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-6 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Accept &amp; Submit Details</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
