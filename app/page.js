import SkinAnalyzer from "@/components/SkinAnalyzer";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="w-full h-full flex flex-col items-center justify-center">
        <Link href="https://glamflow.ma" target="_blank" rel="noopener noreferrer">
          <Image 
            src="/glamflowblack.png"
            alt="GlamFlow Logo"
            width={100}
            height={100}
            priority
          />
        </Link>
      <SkinAnalyzer />
    </main>
  );
}
