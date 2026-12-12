import {NextRequest, NextResponse} from 'next/server';
import CompCode from '@/utility/unique_comp_code';
import { db } from '@/db/knex';

type ComplaintData = {
    catagory: string;
    description: string;
}

export async function POST(req: NextRequest) {
    try {
        const data = await req.json();

        if (!data || !data.complaint || !data.complaint.catagory || !data.complaint.description) {
            return NextResponse.json({ error: 'Invalid complaint data' }, { status: 400 });
        }

        const complaint: ComplaintData = data.complaint;
        const uniqueCode = CompCode();

        await db('Complaint').insert({
            'comp-code': uniqueCode,
            catagory: complaint.catagory,
            description: complaint.description,
            status: 'pending',
        });

        return NextResponse.json({ message: 'Complaint submitted successfully', compCode: uniqueCode, status: 'pending' }, { status: 200 });

    } catch (error) {
        console.error('Error submitting complaint:', error);
        return NextResponse.json({ error: 'Failed to submit complaint' }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const compCode = searchParams.get('comp-code');

        if (!compCode) {
            return NextResponse.json({ error: 'Missing complaint code' }, { status: 400 });
        }

        const complaint = await db('Complaint').where('comp-code', compCode).first();

        if (!complaint) {
            return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
        }

        return NextResponse.json({ complaint }, { status: 200 });

    } catch (error) {
        console.error('Error retrieving complaint:', error);
        return NextResponse.json({ error: 'Failed to retrieve complaint' }, { status: 500 });
    }
}