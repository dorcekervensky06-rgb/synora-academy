import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
async function isAdmin() {
 const {data}=await auth.getSession(); const user=data?.user; if(!user)return false;
 const sql=getDb(); const rows=await sql`SELECT 1 FROM profiles p JOIN profile_roles pr ON pr.profile_id=p.id JOIN roles r ON r.id=pr.role_id WHERE p.auth_user_id=${user.id} AND p.status='active' AND r.code IN ('admin','super_admin') LIMIT 1`;
 return rows.length>0;
}
const defaults={contactEmail:"",phone:"",address:"",aboutTitle:"Qui sommes-nous ?",aboutBody:"",privacyBody:"",facebook:"",instagram:"",tiktok:"",linkedin:"",natcashNumber:"",moncashNumber:""};
export async function GET(){const sql=getDb();const rows=await sql`SELECT setting_value FROM site_settings WHERE setting_key='public_site' LIMIT 1`;return NextResponse.json({settings:{...defaults,...((rows[0]?.setting_value as Record<string,string>)||{})}});}
export async function PUT(request:NextRequest){
 if(!(await isAdmin()))return NextResponse.json({error:"Accès non autorisé."},{status:403});
 let body:{settings?:Record<string,unknown>};try{body=await request.json();}catch{return NextResponse.json({error:"Données invalides."},{status:400});}
 if(!body.settings||typeof body.settings!=="object"||Array.isArray(body.settings))return NextResponse.json({error:"Paramètres invalides."},{status:400});
 const clean:Record<string,string>={};for(const key of Object.keys(defaults)){const v=body.settings[key];if(typeof v!=="string"||v.length>(key.endsWith("Body")?12000:500))return NextResponse.json({error:"Valeur invalide ou trop longue."},{status:400});clean[key]=v.trim();}
 for(const key of ["facebook","instagram","tiktok","linkedin"]){if(clean[key]){try{const u=new URL(clean[key]);if(u.protocol!=="https:"||!u.hostname.includes("."))throw 0;}catch{return NextResponse.json({error:"Les liens sociaux doivent être des URL HTTPS valides."},{status:400});}}}
 if(clean.contactEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.contactEmail))return NextResponse.json({error:"Adresse e-mail invalide."},{status:400});
 for(const key of ["natcashNumber","moncashNumber"]){if(clean[key]){const n=clean[key].replace(/[\s()-]/g,"");if(!/^(?:\+?509)?\d{8}$/.test(n))return NextResponse.json({error:"Les numéros MonCash/NatCash doivent être des numéros haïtiens valides."},{status:400});clean[key]=n.startsWith("+")?n:n.length===8?"+509"+n:n.startsWith("509")?"+"+n:n;}}
 const sql=getDb();await sql`INSERT INTO site_settings(setting_key,setting_value,updated_at) VALUES('public_site',${JSON.stringify(clean)}::jsonb,NOW()) ON CONFLICT(setting_key) DO UPDATE SET setting_value=EXCLUDED.setting_value,updated_at=NOW()`;
 return NextResponse.json({success:true,settings:clean});
}
