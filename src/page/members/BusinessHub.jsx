
import React, { useMemo, useState } from "react";
import {
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    BriefcaseBusiness,
    Building2,
    ChevronRight,
    ExternalLink,
    Filter,
    Globe,
    Handshake,
    MapPin,
    Search,
    Sparkles,
    Store,
    X,
} from "lucide-react";

const categories = [
    "All businesses",
    "Technology",
    "Fashion",
    "Food & Hospitality",
    "Professional Services",
    "Real Estate",
    "Education",
];

const businesses = [
    {
        id: 1,
        name: "The Creative Studio",
        owner: "MOGSOSA Alumni",
        category: "Technology",
        location: "Lagos, Nigeria",
        description:
            "Digital experiences, web development and creative technology solutions for growing businesses.",
        image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900",
        logo: "CS",
        featured: true,
        verified: true,
        offer: "Digital solutions for modern businesses",
        website: "https://example.com",
    },
    {
        id: 2,
        name: "House of Elegance",
        owner: "MOGSOSA Alumni",
        category: "Fashion",
        location: "Ibadan, Nigeria",
        description:
            "Contemporary fashion, bespoke outfits and carefully curated styles for every occasion.",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900",
        logo: "HE",
        featured: true,
        verified: true,
        offer: "Style that speaks for you",
        website: "https://example.com",
    },
    {
        id: 3,
        name: "The Good Table",
        owner: "MOGSOSA Alumni",
        category: "Food & Hospitality",
        location: "Lagos, Nigeria",
        description:
            "Quality catering and food services for private events, corporate gatherings and celebrations.",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900",
        logo: "GT",
        featured: false,
        verified: true,
        offer: "Good food. Great memories.",
        website: "https://example.com",
    },
    {
        id: 4,
        name: "Prime Properties",
        owner: "MOGSOSA Alumni",
        category: "Real Estate",
        location: "Abuja, Nigeria",
        description:
            "Property sales, rentals and investment opportunities with a focus on transparency and trust.",
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900",
        logo: "PP",
        featured: false,
        verified: true,
        offer: "Find your next address",
        website: "https://example.com",
    },
    {
        id: 5,
        name: "BridgePoint Consulting",
        owner: "MOGSOSA Alumni",
        category: "Professional Services",
        location: "Lagos, Nigeria",
        description:
            "Business advisory, strategy and professional consulting services for organisations.",
        image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=900",
        logo: "BC",
        featured: false,
        verified: true,
        offer: "Helping businesses move forward",
        website: "https://example.com",
    },
    {
        id: 6,
        name: "BrightPath Academy",
        owner: "MOGSOSA Alumni",
        category: "Education",
        location: "Online",
        description:
            "Practical learning programmes, professional development and skills training.",
        image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=900",
        logo: "BA",
        featured: false,
        verified: true,
        offer: "Learn. Grow. Achieve.",
        website: "https://example.com",
    },
];

function BusinessCard({ business, onClick }) {
    return (
        <button
            type="button"
            onClick={() => onClick(business)}
            className="group overflow-hidden rounded-2xl border border-[#eee8df] bg-white text-left transition duration-300 hover:-translate-y-1 hover:border-[#c9a227]/60 hover:shadow-xl hover:shadow-[#351515]/5"
        >
            <div className="relative h-48 overflow-hidden bg-[#f2eee8]">
                <img
                    src={business.image}
                    alt={business.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />

                {business.featured && (
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#8e1b1b] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        <Sparkles size={12} />
                        Featured
                    </span>
                )}

                <span className="absolute bottom-4 right-4 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-semibold text-[#51463d] shadow-sm">
                    {business.category}
                </span>
            </div>

            <div className="p-5">
                <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#8e1b1b] text-sm font-bold text-[#f9e400]">
                        {business.logo}
                    </div>

                    <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold text-[#28221e]">
                            {business.name}
                        </h3>
                        <p className="text-xs text-[#91877c]">
                            {business.owner}
                        </p>
                    </div>

                    {business.verified && (
                        <BadgeCheck
                            size={19}
                            className="shrink-0 text-[#a17b18]"
                        />
                    )}
                </div>

                <p className="mb-4 line-clamp-2 min-h-10 text-sm leading-5 text-[#756b61]">
                    {business.description}
                </p>

                <div className="flex items-center justify-between border-t border-[#f0ece6] pt-4">
                    <span className="flex items-center gap-1.5 text-xs text-[#8b8177]">
                        <MapPin size={13} />
                        {business.location}
                    </span>

                    <span className="flex items-center gap-1 text-xs font-semibold text-[#8e1b1b]">
                        View business
                        <ArrowUpRight
                            size={15}
                            className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                    </span>
                </div>
            </div>
        </button>
    );
}

export default function BusinessHub() {
    const [activeCategory, setActiveCategory] = useState("All businesses");
    const [search, setSearch] = useState("");
    const [selectedBusiness, setSelectedBusiness] = useState(null);

    const filteredBusinesses = useMemo(() => {
        return businesses.filter((business) => {
            const matchesCategory =
                activeCategory === "All businesses" ||
                business.category === activeCategory;

            const searchText = search.toLowerCase();

            const matchesSearch =
                business.name.toLowerCase().includes(searchText) ||
                business.category.toLowerCase().includes(searchText) ||
                business.description.toLowerCase().includes(searchText) ||
                business.location.toLowerCase().includes(searchText);

            return matchesCategory && matchesSearch;
        });
    }, [activeCategory, search]);

    const featuredBusinesses = businesses.filter(
        (business) => business.featured
    );

    return (
        <div className="min-h-screen bg-[#faf8f4] pb-12 text-[#28221e]">
            {/* Page heading */}
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#9b7924]">
                        <Store size={15} />
                        MOGSOSA Community
                    </div>

                    <h1 className="font-serif text-3xl font-bold tracking-tight text-[#381919] sm:text-4xl">
                        Business Hub
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-[#81766c]">
                        Discover, connect and support businesses built by
                        members of our alumni community.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        window.alert(
                            "Business submission will be connected in the next phase."
                        )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8e1b1b] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#8e1b1b]/10 transition hover:bg-[#711414]"
                >
                    <BriefcaseBusiness size={17} />
                    List your business
                </button>
            </div>

            {/* Hero */}
            <section className="relative mb-8 overflow-hidden rounded-3xl bg-[#351515]">
                <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-[#c9a227]/20" />
                <div className="absolute -right-4 -top-12 h-52 w-52 rounded-full border border-[#c9a227]/20" />
                <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-[#8e1b1b]/50 blur-3xl" />

                <div className="relative grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.4fr_0.6fr] lg:items-center">
                    <div>
                        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#c9a227]/30 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e3c66e]">
                            <Handshake size={13} />
                            Alumni entrepreneurship
                        </span>

                        <h2 className="max-w-xl font-serif text-3xl font-bold leading-tight text-[#fffaf0] sm:text-4xl lg:text-5xl">
                            Great businesses.
                            <br />
                            <span className="text-[#e2c46c]">
                                One alumni community.
                            </span>
                        </h2>

                        <p className="mt-4 max-w-lg text-sm leading-6 text-[#e0d3c6]">
                            Your next customer, business partner or service
                            provider could be just one connection away.
                            Explore what our alumni community has to offer.
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <a
                                href="#explore-businesses"
                                className="inline-flex items-center gap-2 rounded-xl bg-[#c9a227] px-5 py-3 text-sm font-bold text-[#351515] transition hover:bg-[#e2bd4d]"
                            >
                                Explore businesses
                                <ArrowRight size={16} />
                            </a>

                            <span className="text-xs text-[#cbb9a8]">
                                Connect. Collaborate. Grow.
                            </span>
                        </div>
                    </div>

                    <div className="hidden lg:block">
                        <div className="relative mx-auto max-w-xs rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
                            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#c9a227] text-[#351515]">
                                <Building2 size={25} />
                            </div>
                            <p className="font-serif text-5xl font-bold text-white">
                                {businesses.length.toString().padStart(2, "0")}
                            </p>
                            <p className="mt-1 text-sm text-[#d7c7b8]">
                                Businesses to explore
                            </p>
                            <div className="my-5 h-px bg-white/10" />
                            <p className="text-xs leading-5 text-[#cbb9a8]">
                                A growing network of alumni-owned businesses,
                                services and opportunities.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured */}
            <section className="mb-10">
                <div className="mb-5 flex items-end justify-between">
                    <div>
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.17em] text-[#a17b18]">
                            Handpicked for you
                        </p>
                        <h2 className="font-serif text-2xl font-bold text-[#381919]">
                            Featured businesses
                        </h2>
                    </div>
                    <span className="text-xs text-[#91877c]">
                        Sponsored highlights
                    </span>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    {featuredBusinesses.map((business) => (
                        <button
                            key={business.id}
                            type="button"
                            onClick={() => setSelectedBusiness(business)}
                            className="group relative flex min-h-52 overflow-hidden rounded-2xl bg-[#251a16] text-left"
                        >
                            <img
                                src={business.image}
                                alt={business.name}
                                className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-[#241411] via-[#241411]/80 to-transparent" />

                            <div className="relative flex w-full flex-col justify-between p-6 sm:p-7">
                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#e5c56c]">
                                    <Sparkles size={13} />
                                    Featured business
                                </div>

                                <div>
                                    <p className="mb-1 text-xs text-white/70">
                                        {business.category}
                                    </p>
                                    <h3 className="font-serif text-2xl font-bold text-white">
                                        {business.name}
                                    </h3>
                                    <p className="mt-2 max-w-xs text-sm text-white/75">
                                        {business.offer}
                                    </p>

                                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#e5c56c]">
                                        Discover business
                                        <ArrowUpRight size={15} />
                                    </span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </section>

            {/* Business directory */}
            <section id="explore-businesses">
                <div className="mb-5">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.17em] text-[#a17b18]">
                        The alumni directory
                    </p>
                    <h2 className="font-serif text-2xl font-bold text-[#381919]">
                        Explore businesses
                    </h2>
                    <p className="mt-1 text-sm text-[#91877c]">
                        Find products, services and people to do business with.
                    </p>
                </div>

                {/* Search */}
                <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#eee8df] bg-white p-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a69b90]"
                        />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search businesses, services or locations..."
                            className="w-full rounded-xl bg-[#faf8f4] py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-[#aaa096] focus:ring-2 focus:ring-[#c9a227]/40"
                        />
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-[#faf8f4] px-4 py-3 text-xs font-medium text-[#756b61]">
                        <Filter size={15} />
                        {filteredBusinesses.length} results
                    </div>
                </div>

                {/* Categories */}
                <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
                    {categories.map((category) => (
                        <button
                            key={category}
                            type="button"
                            onClick={() => setActiveCategory(category)}
                            className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
                                activeCategory === category
                                    ? "bg-[#8e1b1b] text-white shadow-md shadow-[#8e1b1b]/10"
                                    : "border border-[#eae3d9] bg-white text-[#756b61] hover:border-[#c9a227] hover:text-[#8e1b1b]"
                            }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* Cards */}
                {filteredBusinesses.length > 0 ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {filteredBusinesses.map((business) => (
                            <BusinessCard
                                key={business.id}
                                business={business}
                                onClick={setSelectedBusiness}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-[#dfd5c8] bg-white px-5 py-16 text-center">
                        <Store
                            size={30}
                            className="mx-auto mb-3 text-[#b8a990]"
                        />
                        <h3 className="font-semibold text-[#381919]">
                            No businesses found
                        </h3>
                        <p className="mt-1 text-sm text-[#91877c]">
                            Try another search or select a different category.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setSearch("");
                                setActiveCategory("All businesses");
                            }}
                            className="mt-4 text-sm font-semibold text-[#8e1b1b]"
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </section>

            {/* Community CTA */}
            <section className="mt-12 flex flex-col gap-5 rounded-2xl border border-[#e9dfd0] bg-[#f1ece3] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9b7924]">
                        <Handshake size={15} />
                        Join the network
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-[#381919]">
                        Are you running a business?
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-[#81766c]">
                        Put your business in front of the MOGSOSA community.
                        Submit your details for review and get discovered by
                        fellow alumni.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        window.alert(
                            "Business submission will be connected in the next phase."
                        )
                    }
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#351515] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8e1b1b]"
                >
                    Submit your business
                    <ChevronRight size={17} />
                </button>
            </section>

            {/* Business detail modal */}
            {selectedBusiness && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedBusiness(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="business-detail-title"
                        onClick={(event) => event.stopPropagation()}
                        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-[#faf8f4] shadow-2xl"
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedBusiness(null)}
                            aria-label="Close business details"
                            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#381919] shadow-md transition hover:bg-[#f2eee8]"
                        >
                            <X size={18} />
                        </button>

                        <div className="relative h-56 bg-[#e9dfd0]">
                            <img
                                src={selectedBusiness.image}
                                alt={selectedBusiness.name}
                                className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            <div className="absolute bottom-5 left-6 right-6">
                                <span className="text-xs font-semibold text-[#e8cf86]">
                                    {selectedBusiness.category}
                                </span>
                                <h2
                                    id="business-detail-title"
                                    className="mt-1 font-serif text-3xl font-bold text-white"
                                >
                                    {selectedBusiness.name}
                                </h2>
                            </div>
                        </div>

                        <div className="p-6 sm:p-8">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#8e1b1b] font-bold text-[#f9e400]">
                                    {selectedBusiness.logo}
                                </div>
                                <div>
                                    <p className="font-semibold text-[#381919]">
                                        {selectedBusiness.owner}
                                    </p>
                                    <p className="flex items-center gap-1 text-xs text-[#91877c]">
                                        <MapPin size={12} />
                                        {selectedBusiness.location}
                                    </p>
                                </div>
                                <BadgeCheck
                                    size={20}
                                    className="ml-auto text-[#a17b18]"
                                />
                            </div>

                            <p className="text-sm leading-7 text-[#756b61]">
                                {selectedBusiness.description}
                            </p>

                            <div className="mt-6 rounded-xl border border-[#eadfca] bg-[#f2ece0] p-4">
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#9b7924]">
                                    Business highlight
                                </p>
                                <p className="text-sm font-semibold text-[#381919]">
                                    {selectedBusiness.offer}
                                </p>
                            </div>

                            <a
                                href={selectedBusiness.website}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#8e1b1b] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#711414]"
                            >
                                Visit business website
                                <ExternalLink size={16} />
                            </a>

                            <p className="mt-3 text-center text-[10px] text-[#a69b90]">
                                Sample business details for UI preview.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
