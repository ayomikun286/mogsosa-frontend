import { useEffect, useState } from "react";
import Button from "../ui/Button.jsx";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
const HERO_SLIDES = [
    {
        src: "/images/aerial-front.webp",
        alt: "Moslem Grammar School campus and alumni gathering",
    },
    {
        src: "/images/aerial-wide.webp",
        alt: "MOGSOSA community project and heritage celebration",
    },
];

function HeroSlider({
    slides = HERO_SLIDES,
    intervalMs = 5000,
    children,
}) {
    const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

    useEffect(() => {
        if (slides.length <= 1) return;

        const timer = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % slides.length);
        }, intervalMs);

        return () => clearInterval(timer);
    }, [slides.length, intervalMs]);

    return (
        <section
            aria-label="Featured highlights"
            className="relative min-h-[100vh] w-full overflow-hidden bg-heritage-950 text-white flex items-center pt-25"
        >
            {/* Background Image Slides */}
            <div className="absolute inset-0 z-0" aria-hidden="true">
                {slides.map((slide, index) => {
                    const isActive = index === activeIndex;
                    return (
                        <img
                            key={slide.src}
                            src={slide.src}
                            alt={slide.alt}
                            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${isActive ? "opacity-100 scale-100" : "opacity-0 scale-105"
                                }`}
                        />
                    );
                })}

                {/* Dark overlay for text contrast */}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(122_21_21/0.3)_0%,rgb(122_21_21/0.5)_20%,rgb(92_16_16/0.9)_36%,rgb(58_12_12/0.95)_100%)] lg:bg-[linear-gradient(90deg,rgb(74_13_13/0.97)_0%,rgb(122_21_21/0.9)_36%,rgb(122_21_21/0.5)_62%,rgb(122_21_21/0.12)_100%)]" />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-heritage-950/70 to-transparent" />
            </div>

            {/* Foreground Hero Content */}
            <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
                {children ?? (
                    <div className="flex items-center justify-between flex-col-reverse md:flex-row lg:flex-row gap-10 lg:gap-20 md:justify-center lg:justify-between md:items-center">
                        <div className="max-w-2xl space-y-5 z-10">

                            {/* eye brow */}
                            <div className="hidden  border px-5 bg-heritage-200/10 w-fit h-9 border-white/20 rounded-2xl md:flex items-center justify-center gap-2 ">
                                <span className=" block w-2 h-2 bg-gold-500 rounded-full"></span>
                                <p className="font-bold text-sm  ">Moslem Grammar School Old Students' Association</p>
                            </div>



                            {/* header text */}
                            <h1 className="font-heading font-medium text-white text-4xl font-bold leading-tight sm:text-4xl lg:text-5xl">
                                One School.
                                <span className="block text-ivory-100">
                                    Many Generations.
                                </span>
                                <span className="block text-gold-500">
                                    One Connected Future.
                                </span>
                            </h1>


                            <h1 className="italic text-xl md:text-2xl lg:text-2xl">Your school days may be over. Your MOGSOSA story isn't.</h1>

                            <p className="text-md md:2xl lg:text-[20px]">
                                The official home of old students of Moslem Grammar School, Odinjo, Ibadan: reconnect with your graduating set, stay informed and help build a stronger community.
                            </p>

                            <div className="flex flex-col w-full md:flex-row justify-start items-center gap-3">
                                <Button  onClick={() => navigate("/register")} className="w-full lg:w-fit" variant="ordinary">join MOGSOSA <ArrowRight size={20} /></Button>
                                <Button  onClick={() => navigate("/login")} className="w-full lg:w-fit" variant="white" >Sign in</Button>
                            </div>




                        </div>



                        {/* crest */}

                        <div className="bg-white/90 p-5 md:p-8 rounded-full border-10 border-gold-600/95 md:mr-32">
                            <img
                                src="/images/mogsosa-crest.png"
                                alt="MOGSOSA CREST"
                                className="w-28 md:w-54 object-contain"
                            />
                        </div>




                    </div>



                )}
            </div>
        </section>
    );
}

export default HeroSlider;