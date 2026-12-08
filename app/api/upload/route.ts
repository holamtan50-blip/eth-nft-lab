import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const name = formData.get("name") as string;

    if (!file || !name) {
      return NextResponse.json({ error: "File and name are required" }, { status: 400 });
    }

    const pinataJwt = process.env.PINATA_JWT;
    if (!pinataJwt) throw new Error("PINATA_JWT is not set");

    // 1. 이미지 업로드
    const imgData = new FormData();
    imgData.append("file", file);
    imgData.append("pinataOptions", JSON.stringify({ cidVersion: 1 }));

    const imgRes = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: { Authorization: `Bearer ${pinataJwt}` },
      body: imgData,
    });
    
    if (!imgRes.ok) throw new Error("Image upload failed");
    const imgJson = await imgRes.json();
    const imageUri = `ipfs://${imgJson.IpfsHash}`;

    // 2. 메타데이터 JSON 생성 및 업로드
    const metadata = {
      name,
      description: "Dynamic NFT minted via eth-nft-lab DApp",
      image: imageUri,
    };

    const metaBlob = new Blob([JSON.stringify(metadata)], { type: "application/json" });
    const metaData = new FormData();
    metaData.append("file", metaBlob, "metadata.json");
    metaData.append("pinataOptions", JSON.stringify({ cidVersion: 1 }));

    const metaRes = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: { Authorization: `Bearer ${pinataJwt}` },
      body: metaData,
    });

    if (!metaRes.ok) throw new Error("Metadata upload failed");
    const metaJson = await metaRes.json();

    // 최종 tokenURI 반환
    return NextResponse.json({ tokenURI: `ipfs://${metaJson.IpfsHash}` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}