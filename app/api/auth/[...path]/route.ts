import { neonAuth } from "@/lib/auth";

type Context = { params: Promise<{ path: string[] }> };

export function GET(request: Request, context: Context) { return neonAuth().handler().GET(request, context); }
export function POST(request: Request, context: Context) { return neonAuth().handler().POST(request, context); }
export function PUT(request: Request, context: Context) { return neonAuth().handler().PUT(request, context); }
export function DELETE(request: Request, context: Context) { return neonAuth().handler().DELETE(request, context); }
export function PATCH(request: Request, context: Context) { return neonAuth().handler().PATCH(request, context); }
