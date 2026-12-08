"use client";

import { useEffect, useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseAbi } from "viem";

const NFT = process.env.NEXT_PUBLIC_NFT_ADDRESS as `0x${string}`;
const ITEMS = process.env.NEXT_PUBLIC_ITEMS_ADDRESS as `0x${string}`;

const nftAbi = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function tokenURI(uint256) view returns (string)",
  "function mint(address,string) returns (uint256)",
  "function approve(address,uint256)",
  "function transferFrom(address,address,uint256)",
  "function safeTransferFrom(address,address,uint256)",
]);
const itemsAbi = parseAbi([
  "function balanceOf(address,uint256) view returns (uint256)",
  "function uri(uint256) view returns (string)",
  "function mint(address,uint256,uint256)",
  "function safeTransferFrom(address,address,uint256,uint256,bytes)",
  "function safeBatchTransferFrom(address,address,uint256[],uint256[],bytes)",
]);

const ipfsToHttp = (uri: string) =>
  uri.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");

function useIPFSMetadata(tokenUri?: string) {
  const [meta, setMeta] = useState<{ name: string; image: string } | null>(null);
  useEffect(() => {
    if (!tokenUri) return;
    fetch(ipfsToHttp(tokenUri))
      .then((res) => res.json())
      .then((data) => setMeta({ name: data.name || "Unknown", image: data.image ? ipfsToHttp(data.image) : "" }))
      .catch(() => console.log("Metadata not found"));
  }, [tokenUri]);
  return meta;
}

// 기본 프로페셔널 SVG 아트워크
const ItemArtwork = ({ id, className }: { id: number, className?: string }) => {
  if (id === 1) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 rounded-xl relative overflow-hidden ${className}`}>
        <div className="absolute inset-0 bg-emerald-500/5"></div>
        <svg className="w-10 h-10 text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)] relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
        </svg>
      </div>
    );
  }
  if (id === 2) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 rounded-xl relative overflow-hidden ${className}`}>
        <div className="absolute inset-0 bg-blue-500/5"></div>
        <svg className="w-10 h-10 text-blue-400 drop-shadow-[0_0_10px_rgba(59,130,246,0.5)] relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      </div>
    );
  }
  return (
    <div className={`flex items-center justify-center bg-gradient-to-br from-yellow-900/40 to-slate-900 border border-yellow-500/30 rounded-xl relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-yellow-500/10"></div>
      <svg className="w-10 h-10 text-yellow-400 drop-shadow-[0_0_15px_rgba(234,179,8,0.6)] relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    </div>
  );
};

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const { address, isConnected } = useAccount();
  
  const { data: hash, writeContract, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  const [mintName, setMintName] = useState("");
  const [mintFile, setMintFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [transferTo, setTransferTo] = useState("");
  const [transferId, setTransferId] = useState("1");
  const [transferAmount, setTransferAmount] = useState("1");

  // 🚀 로컬 이미지 오버라이드 상태 (LocalStorage 연동)
  const [customImages, setCustomImages] = useState<Record<number, string>>({});

  const { data: nftBalance, refetch: refetchNft } = useReadContract({ address: NFT, abi: nftAbi, functionName: "balanceOf", args: address ? [address] : undefined });
  const { data: swordBal, refetch: refetchItems } = useReadContract({ address: ITEMS, abi: itemsAbi, functionName: "balanceOf", args: address ? [address, 1n] : undefined });
  const { data: shieldBal, refetch: refetchShield } = useReadContract({ address: ITEMS, abi: itemsAbi, functionName: "balanceOf", args: address ? [address, 2n] : undefined });
  const { data: legendaryBal, refetch: refetchLegendary } = useReadContract({ address: ITEMS, abi: itemsAbi, functionName: "balanceOf", args: address ? [address, 3n] : undefined });

  const { data: nftUri0 } = useReadContract({ address: NFT, abi: nftAbi, functionName: "tokenURI", args: [0n] });
  const { data: nftUri1 } = useReadContract({ address: NFT, abi: nftAbi, functionName: "tokenURI", args: [1n] });

  const meta0 = useIPFSMetadata(nftUri0);
  const meta1 = useIPFSMetadata(nftUri1);

  useEffect(() => { 
    setMounted(true); 
    // 로컬 스토리지에서 커스텀 이미지 불러오기
    const saved = localStorage.getItem("customErc1155Images");
    if (saved) setCustomImages(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (mintFile) {
      const url = URL.createObjectURL(mintFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else setPreviewUrl(null);
  }, [mintFile]);

  useEffect(() => {
    if (isConfirmed) { refetchNft(); refetchItems(); refetchShield(); refetchLegendary(); reset(); }
  }, [isConfirmed, refetchNft, refetchItems, refetchShield, refetchLegendary, reset]);

  if (!mounted) return <div className="min-h-screen bg-[#050505]" />;

  const isProcessing = isPending || isConfirming || isUploading;
  const disableActions = !isConnected || isProcessing;

  const handleMint = async () => {
    if (!mintFile || !mintName || !address) return;
    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", mintFile);
      formData.append("name", mintName);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      writeContract({ address: NFT, abi: nftAbi, functionName: "mint", args: [address, data.tokenURI] });
      setMintName(""); setMintFile(null);
    } catch (err: any) { alert("Upload failed: " + err.message); } 
    finally { setIsUploading(false); }
  };

  // 🚀 내 컴퓨터의 이미지를 업로드하고 로컬 스토리지에 저장하는 함수
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, id: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      const newImages = { ...customImages, [id]: base64 };
      setCustomImages(newImages);
      localStorage.setItem("customErc1155Images", JSON.stringify(newImages));
    };
    reader.readAsDataURL(file);
  };

  const ImageWithFallback = ({ src, alt, className }: { src?: string, alt: string, className?: string }) => {
    const [hasError, setHasError] = useState(false);
    if (!src || hasError) {
      return (
        <div className={`flex flex-col items-center justify-center bg-slate-800 text-slate-500 ${className}`}>
          <svg className="w-8 h-8 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      );
    }
    return <img src={src} alt={alt} className={className} onError={() => setHasError(true)} />;
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-200 font-sans selection:bg-indigo-500/30 pb-20 relative overflow-hidden">
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />

      <nav className="sticky top-0 z-50 border-b border-white/5 bg-black/40 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-xl font-bold text-white">Ξ</div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">eth-nft-lab</h1>
              <p className="text-xs text-slate-400 font-medium">Pro Web3 Interface</p>
            </div>
          </div>
          <ConnectButton showBalance={false} chainStatus="icon" accountStatus="full" />
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pt-8 space-y-8 relative z-10">
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
            <p className="text-xs text-slate-400 font-medium mb-1">ERC-721 Collectibles</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-white">{nftBalance?.toString() ?? "0"}</p>
              <span className="text-xs text-indigo-400">NFTs</span>
            </div>
          </div>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
            <p className="text-xs text-slate-400 font-medium mb-1">ERC-1155 Fungibles</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-white">{(Number(swordBal) + Number(shieldBal)) || 0}</p>
              <span className="text-xs text-emerald-400">Items</span>
            </div>
          </div>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-500/10 blur-2xl rounded-full"></div>
            <p className="text-xs text-slate-400 font-medium mb-1">ERC-1155 Unique</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-white">{legendaryBal?.toString() ?? "0"}</p>
              <span className="text-xs text-yellow-400 font-bold">NFT</span>
            </div>
          </div>
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 flex flex-col justify-center">
            <p className="text-xs text-slate-400 font-medium mb-1">Network</p>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-red-500'}`}></span>
              <p className="text-sm font-semibold text-white">{isConnected ? "Sepolia" : "Offline"}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            
            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span> ERC-721 Gallery
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/30 rounded-2xl p-3 border border-white/5 relative group">
                  <ImageWithFallback src={meta0?.image} alt="NFT0" className="w-full aspect-square object-cover rounded-xl mb-3" />
                  <p className="text-sm font-semibold text-white truncate">{meta0?.name || "Token #0"}</p>
                  <p className="text-xs text-indigo-400 font-mono mt-1">ID: 0 (Unique)</p>
                </div>
                {Number(nftBalance) > 1 && (
                  <div className="bg-black/30 rounded-2xl p-3 border border-white/5 relative group">
                    <ImageWithFallback src={meta1?.image} alt="NFT1" className="w-full aspect-square object-cover rounded-xl mb-3" />
                    <p className="text-sm font-semibold text-white truncate">{meta1?.name || "Token #1"}</p>
                    <p className="text-xs text-indigo-400 font-mono mt-1">ID: 1 (Unique)</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
              <div className="flex justify-between items-end mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> ERC-1155 Inventory
                </h3>
                <span className="text-[10px] text-slate-500 bg-white/5 px-2 py-1 rounded-md">Hover to change image</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Sword (ID: 1) */}
                <div className="bg-black/30 rounded-2xl p-3 border border-white/5 flex flex-col items-center text-center group">
                  <div className="relative w-16 h-16 mb-2 rounded-xl overflow-hidden group-hover:border-emerald-500/50 border border-transparent transition-colors">
                    {customImages[1] ? (
                      <img src={customImages[1]} alt="Custom Sword" className="w-full h-full object-cover" />
                    ) : (
                      <ItemArtwork id={1} className="w-full h-full" />
                    )}
                    {/* 호버 시 나타나는 업로드 오버레이 */}
                    <label className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                      <svg className="w-4 h-4 text-white mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      <span className="text-[9px] text-white font-bold">Change</span>
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, 1)} />
                    </label>
                  </div>
                  <p className="text-sm font-semibold text-white truncate w-full">Legendary Sword</p>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full mt-1 font-medium">Fungible (x{swordBal?.toString()})</span>
                </div>

                {/* Shield (ID: 2) */}
                <div className="bg-black/30 rounded-2xl p-3 border border-white/5 flex flex-col items-center text-center group">
                  <div className="relative w-16 h-16 mb-2 rounded-xl overflow-hidden group-hover:border-blue-500/50 border border-transparent transition-colors">
                    {customImages[2] ? (
                      <img src={customImages[2]} alt="Custom Shield" className="w-full h-full object-cover" />
                    ) : (
                      <ItemArtwork id={2} className="w-full h-full" />
                    )}
                    <label className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                      <svg className="w-4 h-4 text-white mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      <span className="text-[9px] text-white font-bold">Change</span>
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, 2)} />
                    </label>
                  </div>
                  <p className="text-sm font-semibold text-white truncate w-full">Wooden Shield</p>
                  <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full mt-1 font-medium">Fungible (x{shieldBal?.toString()})</span>
                </div>

                {/* Legendary NFT (ID: 3) */}
                <div className="bg-gradient-to-b from-yellow-500/10 to-transparent rounded-2xl p-3 border border-yellow-500/20 flex flex-col items-center text-center group">
                  <div className="relative w-16 h-16 mb-2 rounded-xl overflow-hidden group-hover:border-yellow-400/50 border border-transparent transition-colors">
                    {customImages[3] ? (
                      <img src={customImages[3]} alt="Custom Legendary" className="w-full h-full object-cover" />
                    ) : (
                      <ItemArtwork id={3} className="w-full h-full" />
                    )}
                    <label className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                      <svg className="w-4 h-4 text-white mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      <span className="text-[9px] text-white font-bold">Change</span>
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, 3)} />
                    </label>
                  </div>
                  <p className="text-sm font-semibold text-yellow-100 truncate w-full">Legendary Trophy</p>
                  <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full mt-1 font-bold">Unique (x{legendaryBal?.toString()})</span>
                </div>

              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">Mint ERC-721</h3>
              <div className="space-y-4">
                <div className="w-full aspect-square rounded-2xl bg-black/50 border border-white/10 overflow-hidden relative group mb-4">
                  {previewUrl ? <img src={previewUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex flex-col items-center justify-center text-slate-500"><span className="text-4xl mb-2">🖼️</span><span className="text-xs">Select Image</span></div>}
                </div>
                <input type="text" value={mintName} onChange={(e) => setMintName(e.target.value)} placeholder="NFT Name" className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-500 outline-none" />
                <input type="file" accept="image/*" onChange={(e) => setMintFile(e.target.files?.[0] || null)} className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20" />
                <button onClick={handleMint} disabled={disableActions || !mintFile || !mintName} className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50">
                  {isUploading ? "Uploading..." : isPending ? "Confirming..." : isConfirming ? "Minting..." : "Mint NFT"}
                </button>
              </div>
            </div>

            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">ERC-1155 Features</h3>
              <div className="space-y-4">
                <button 
                  onClick={() => writeContract({ address: ITEMS, abi: itemsAbi, functionName: "mint", args: [address!, 3n, 1n] })} 
                  disabled={disableActions || Number(legendaryBal) > 0}
                  className="w-full py-2 bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-400 border border-yellow-500/30 font-medium rounded-lg transition-all disabled:opacity-50 flex justify-center items-center gap-2"
                >
                  🏆 Mint Legendary NFT (Supply=1)
                </button>

                <div className="h-px w-full bg-white/10 my-2"></div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Recipient</label>
                  <input type="text" value={transferTo} onChange={(e) => setTransferTo(e.target.value)} placeholder="0x..." className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none mb-2" />
                </div>
                <div className="flex gap-2">
                  <select value={transferId} onChange={(e) => setTransferId(e.target.value)} className="w-1/3 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none">
                    <option value="1">Sword (ID:1)</option>
                    <option value="2">Shield (ID:2)</option>
                  </select>
                  <input type="number" value={transferAmount} onChange={(e) => setTransferAmount(e.target.value)} className="w-2/3 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none" />
                </div>
                <button 
                  onClick={() => {
                    if(!transferTo || !address) return;
                    writeContract({
                      address: ITEMS, abi: itemsAbi, functionName: "safeTransferFrom",
                      args: [address, transferTo as `0x${string}`, BigInt(transferId), BigInt(transferAmount), "0x"],
                    });
                  }} 
                  disabled={disableActions || !transferTo} 
                  className="w-full py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 font-medium rounded-lg transition-all disabled:opacity-50"
                >
                  Send Items
                </button>

                <button 
                  onClick={() => {
                    if(!transferTo || !address) return;
                    writeContract({
                      address: ITEMS, abi: itemsAbi, functionName: "safeBatchTransferFrom",
                      args: [address, transferTo as `0x${string}`, [1n, 2n], [1n, 1n], "0x"],
                    });
                  }} 
                  disabled={disableActions || !transferTo} 
                  className="w-full py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 border border-purple-500/30 font-medium rounded-lg transition-all disabled:opacity-50"
                >
                  ⚡ Batch Transfer (ID 1 & 2)
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-white mb-2">ERC-721 Transfer Methods</h3>
          <p className="text-sm text-slate-400 mb-6">Transfer 및 TransferFrom 과제 실습 (대상: Token #0)</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border border-white/5 rounded-xl bg-black/20">
              <h4 className="text-sm font-semibold text-white mb-2">1. Approve</h4>
              <button onClick={() => writeContract({ address: NFT, abi: nftAbi, functionName: "approve", args: ["0x000000000000000000000000000000000000dEaD", 0n] })} disabled={disableActions} className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm transition-all">Approve to 0xdEaD</button>
            </div>
            <div className="p-4 border border-white/5 rounded-xl bg-black/20">
              <h4 className="text-sm font-semibold text-white mb-2">2. transferFrom</h4>
              <button onClick={() => writeContract({ address: NFT, abi: nftAbi, functionName: "transferFrom", args: [address!, "0x000000000000000000000000000000000000dEaD", 0n] })} disabled={disableActions} className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm transition-all">transferFrom</button>
            </div>
            <div className="p-4 border border-white/5 rounded-xl bg-black/20">
              <h4 className="text-sm font-semibold text-white mb-2">3. safeTransferFrom</h4>
              <button onClick={() => writeContract({ address: NFT, abi: nftAbi, functionName: "safeTransferFrom", args: [address!, "0x000000000000000000000000000000000000dEaD", 0n] })} disabled={disableActions} className="w-full py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-lg text-sm transition-all">safeTransferFrom</button>
            </div>
          </div>
        </div>

        {(hash || error) && (
          <div className="fixed bottom-6 right-6 z-50">
            {hash && (
              <div className="bg-[#111] border border-white/10 rounded-2xl p-4 shadow-2xl min-w-[320px]">
                <div className="flex items-center gap-3 mb-2">
                  {isConfirming ? <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /> : <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-black text-xs">✓</div>}
                  <p className="font-semibold text-white">{isConfirming ? "Confirming..." : "Success"}</p>
                </div>
                <a href={`https://sepolia.etherscan.io/tx/${hash}`} target="_blank" rel="noreferrer" className="text-xs text-indigo-400 font-mono break-all line-clamp-1">{hash}</a>
              </div>
            )}
            {error && (
              <div className="bg-red-950/80 border border-red-500/30 backdrop-blur-md rounded-2xl p-4 shadow-2xl max-w-md">
                <p className="font-semibold text-red-400 text-sm mb-1">Transaction Failed</p>
                <p className="text-xs text-red-200/70 line-clamp-3">{error.message.includes("User rejected") ? "Rejected in wallet." : error.message}</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}