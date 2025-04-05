import SkinAnalyzer from "@/components/SkinAnalyzer";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="w-full h-full flex flex-col items-center justify-start">
      <div className=" ">
        <Link href="https://glamflow.ma" target="_blank" rel="noopener noreferrer">
          <Image 
            src="/glamflowblack.png"
            alt="GlamFlow Logo"
            width={200}
            height={80}
            priority
          />
        </Link>
      </div>
      <SkinAnalyzer />
    </main>
  );
}
