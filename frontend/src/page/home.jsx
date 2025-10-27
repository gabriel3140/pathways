import React from 'react'
import Navbar from '../components/navbar'
import Footer from '../components/footer'
import banner from '../assets/nu-lipa-hero.jpg'
// Video will be served from public directory

function home() {
    return (
        <div className="flex flex-col min-h-screen">

        <Navbar/>

            {/* Secondary Header */}
            <div className="bg-yellow-400 py-2">
                <nav className="container mx-auto px-4 text-right">
                    <a href="/partners" className="hover:underline font-medium">
                            Industry Partners
                        </a>
                </nav>
            </div>

            {/* Hero Section */}
            <section className="relative">
                <img
                    src={banner}
                    alt="NU Campus Building"
                    className="w-full h-[400px] object-cover"
                />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <h1 className="text-4xl md:text-5xl font-bold text-white text-center">
                        Welcome to <span className="text-yellow-400">NU PATHWAYS</span>
                    </h1>
                </div>
            </section>

            {/* Welcome Section */}
            <section className="bg-yellow-400 py-12">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row gap-8 items-center">
                        <div className="w-full md:w-1/3 bg-white p-6 rounded-lg flex justify-center items-center">
                            <div className="relative w-full aspect-video bg-red-600 rounded-lg flex justify-center items-center cursor-pointer">
                                {/* Embedded NU Hymn YouTube video with autoplay and loop enabled */}
                                <div className="w-full h-full flex items-center justify-center">
                                    <iframe
                                        width="100%"
                                        height="100%"
                                        src="https://www.youtube.com/embed/-005Qy_uJyA?autoplay=1&loop=1&playlist=-005Qy_uJyA&mute=1"
                                        title="National University Hymn"
                                        frameBorder="0"
                                        allow="autoplay; encrypted-media; picture-in-picture"
                                        allowFullScreen
                                        className="rounded-lg"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="w-full md:w-2/3">
                            <h2 className="text-2xl font-bold mb-4">Welcome to National University Lipa</h2>
                            <p className="mb-4">Home of the NU Bulldogs</p>
                            <p className="mb-4">
                                NU Lipa offers the National University's high-quality education to students in Lipa and surrounding
                                areas. We are committed to providing excellent academic programs and student services.
                            </p>
                            <p className="mb-4">
                                Our campus features modern facilities and state-of-the-art technology to enhance the learning experience
                                of our students.
                            </p>
                            <p>
                                We are dedicated to producing graduates who are skilled and ready for the demands of the modern
                                workplace.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Banner Section */}
            <section className="py-8">
                <div className="container mx-auto px-4">
                    <div className="bg-gradient-to-r from-[#1e3a8a] to-yellow-400 rounded-lg p-8 flex items-center justify-between">
                        <div className="flex items-center">
                            <div className="mr-4">
                                {/* <img
                                    src={}
                                    alt="NU Logo"
                                    width={80}
                                    height={80}
                                    className="rounded-full" 
                                /> */}
                            </div>
                            <div className="text-white">
                                <h3 className="text-xl font-bold">NATIONAL UNIVERSITY</h3>
                                <p className="text-sm">Education that works</p>
                            </div>
                        </div>
                        <div className="text-white text-center">
                            <span className="text-6xl font-bold">124 Years</span>
                            <p className="text-sm">Honoring Years of Education that works.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Programs Section */}
            <section className="bg-[#1e3a8a] text-white py-12">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-xl font-bold text-yellow-400 mb-4">ACADEME INDUSTRY LINKAGE AND PLACEMENT</h3>
                            <p className="text-sm">
                                Academic Industry Linkage and Placement Office (AILPO) is an important function of the university. The National University Lipa
                                focuses on establishing and nurturing partnerships between the academe and industry to ensure that our
                                graduates are equipped with the necessary skills and knowledge to meet the demands of their future
                                careers.
                            </p>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-yellow-400 mb-4">NATIONAL UNIVERSITY COLLEGES</h3>
                            <p className="text-sm">
                                The Colleges of National University Lipa offer a wide range of programs in business, computing, engineering, health sciences, hospitality, tourism, arts, and sciences each designed to equip students with industry-relevant skills, hands-on training, and values-driven education to prepare them for successful careers and meaningful contributions to society.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <Footer/>
        </div>
    )
}

export default home