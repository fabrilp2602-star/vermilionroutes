import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { findOwnAffiliate } from '@/lib/server/affiliates';
import { requireUser } from '@/lib/server/userAuth';
import { AFFILIATES_COLLECTION } from '@/lib/affiliates';

export const runtime = 'nodejs';

/** Equipo de nivel 1 y 2, sin los datos personales de sus miembros. */
export async function GET(req: Request) {
  const auth = await requireUser(req);
  if ('response' in auth) return auth.response;

  try {
    const me = await findOwnAffiliate(auth.user);
    if (!me) return NextResponse.json({ network: [] });

    const affiliates = getAdminDb().collection(AFFILIATES_COLLECTION);
    const [direct, extended] = await Promise.all([
      affiliates.where('parentId', '==', me.username).get(),
      affiliates.where('granId', '==', me.username).get(),
    ]);

    const toNode = (level: 1 | 2) => (doc: (typeof direct.docs)[number]) => {
      const d = doc.data();
      return {
        username: d.username,
        name: d.name,
        level,
        salesCount: d.salesCount || 0,
        totalContribution: d.monthlyVolume || 0,
        joinedAt: d.createdAt,
      };
    };

    return NextResponse.json({
      network: [
        ...direct.docs.filter((d) => d.id !== me.id).map(toNode(1)),
        ...extended.docs.filter((d) => d.id !== me.id && d.data().parentId !== me.username).map(toNode(2)),
      ],
    });
  } catch (err) {
    console.error('[affiliates/network]', err);
    return NextResponse.json({ error: 'UNAVAILABLE' }, { status: 503 });
  }
}
