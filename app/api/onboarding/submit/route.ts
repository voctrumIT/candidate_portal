import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const STORE_PATH = path.resolve(process.cwd(), "..", ".shared-onboarding-submissions.json");

export interface StoredOnboardingSubmission {
  applicationId: string;
  jobId?: string;
  candidateId?: string;
  tenantId?: string;
  email: string;
  submittedAt: string;
  offerAccepted: boolean;
  isEmployeeCreated?: boolean;
  personalDetails: {
    firstName: string;
    lastName: string;
    middleName?: string;
    dateOfBirth?: string;
    age?: string;
    gender?: string;
    maritalStatus?: string;
    bloodGroup?: string;
    fatherName?: string;
    motherName?: string;
    occupation?: string;
  };
  addressDetails: {
    country: string;
    state?: string;
    city?: string;
    zipCode?: string;
    buildingNo?: string;
    streetNumber?: string;
  };
  contactDetails: {
    email: string;
    secondaryEmail?: string;
    phone: string;
    emergencyContactName?: string;
    emergencyContactNumber?: string;
    relationshipToEmployee?: string;
  };
  bankAndIdDetails: {
    governmentIdType1?: string;
    governmentIdNumber1?: string;
    governmentIdType2?: string;
    governmentIdNumber2?: string;
    taxIdentificationNumber?: string;
    bankName?: string;
    accountNumber?: string;
    ifscSwiftCode?: string;
    bankBranch?: string;
  };
  rawFormData?: Record<string, any>;
}

async function readStore(): Promise<StoredOnboardingSubmission[]> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeStore(records: StoredOnboardingSubmission[]): Promise<void> {
  await fs.writeFile(STORE_PATH, JSON.stringify(records, null, 2), "utf-8");
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const applicationId = searchParams.get("applicationId")?.trim();
    const email = searchParams.get("email")?.trim().toLowerCase();

    const records = await readStore();

    if (applicationId) {
      const match = records.find(
        (r) => r.applicationId === applicationId || r.jobId === applicationId
      );
      return NextResponse.json({ success: true, payload: match || null });
    }

    if (email) {
      const match = records.find((r) => r.email?.toLowerCase() === email);
      return NextResponse.json({ success: true, payload: match || null });
    }

    return NextResponse.json({ success: true, payload: records });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || "Failed to read onboarding submissions." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const applicationId = String(body?.applicationId || "").trim();
    const formData = body?.formData;

    if (!applicationId) {
      return NextResponse.json(
        { success: false, message: "Application ID is required." },
        { status: 400 }
      );
    }

    if (!formData || !formData.firstName?.trim() || !formData.lastName?.trim() || !formData.email?.trim()) {
      return NextResponse.json(
        { success: false, message: "First name, last name, and email are required." },
        { status: 400 }
      );
    }

    const record: StoredOnboardingSubmission = {
      applicationId,
      jobId: body?.jobId ? String(body.jobId).trim() : undefined,
      candidateId: body?.candidateId ? String(body.candidateId).trim() : undefined,
      tenantId: body?.tenantId ? String(body.tenantId).trim() : undefined,
      email: String(formData.email).trim(),
      submittedAt: new Date().toISOString(),
      offerAccepted: true,
      isEmployeeCreated: false,
      personalDetails: {
        firstName: String(formData.firstName || "").trim(),
        lastName: String(formData.lastName || "").trim(),
        middleName: String(formData.middleName || "").trim(),
        dateOfBirth: String(formData.dateOfBirth || "").trim(),
        age: String(formData.age || "").trim(),
        gender: String(formData.gender || "").trim(),
        maritalStatus: String(formData.maritalStatus || "").trim(),
        bloodGroup: String(formData.bloodGroup || "").trim(),
        fatherName: String(formData.fathersName || "").trim(),
        motherName: String(formData.mothersName || "").trim(),
        occupation: String(formData.occupation || "").trim(),
      },
      addressDetails: {
        country: String(formData.country || "").trim(),
        state: String(formData.state || "").trim(),
        city: String(formData.city || "").trim(),
        zipCode: String(formData.zipCode || "").trim(),
        buildingNo: String(formData.buildingNo || "").trim(),
        streetNumber: String(formData.street || "").trim(),
      },
      contactDetails: {
        email: String(formData.email || "").trim(),
        secondaryEmail: String(formData.secondaryEmail || "").trim(),
        phone: String(formData.phone || "").trim(),
        emergencyContactName: String(formData.emergencyContact || "").trim(),
        emergencyContactNumber: String(formData.emergencyPhone || "").trim(),
        relationshipToEmployee: String(formData.relationship || "").trim(),
      },
      bankAndIdDetails: {
        governmentIdType1: String(formData.idType1 || "").trim(),
        governmentIdNumber1: String(formData.idNo1 || "").trim(),
        governmentIdType2: String(formData.idType2 || "").trim(),
        governmentIdNumber2: String(formData.idNo2 || "").trim(),
        taxIdentificationNumber: String(formData.taxId || "").trim(),
        bankName: String(formData.bankName || "").trim(),
        accountNumber: String(formData.accountNo || "").trim(),
        ifscSwiftCode: String(formData.ifscSwift || "").trim(),
        bankBranch: String(formData.branch || "").trim(),
      },
      rawFormData: formData,
    };

    const records = await readStore();
    const idx = records.findIndex((r) => r.applicationId === applicationId);
    if (idx >= 0) {
      records[idx] = { ...records[idx], ...record };
    } else {
      records.unshift(record);
    }

    await writeStore(records);

    return NextResponse.json({
      success: true,
      message: "Offer accepted and onboarding details saved successfully.",
      payload: record,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || "Failed to save onboarding details." },
      { status: 500 }
    );
  }
}
