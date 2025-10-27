import React from 'react'
import Logo from '../assets/NU_shield.svg.png'

function navbar() {
    return (
        <header className="bg-[#1e3a8a] text-white">
            <div className="container mx-auto px-4 flex justify-between items-center py-3">
                <div className="flex items-center">
                    <div className="mr-2">
                        <img
                            src={Logo}
                            alt="NU LIPA"
                            width={30}
                            height={30}
                            className="rounded-full"
                        />
                    </div>
                    <span className="font-bold text-lg">NU LIPA</span>
                </div>
                <nav className="hidden md:flex space-x-6">
                    <a href="/home" className="hover:underline font-medium">
                        Home
                    </a>
                    <a href="/news" className="hover:underline font-medium">
                        News
                    </a>
                    <a href="/about" className="hover:underline font-medium">
                        About
                    </a>
                    <a href="/contact" className="hover:underline font-medium">
                        Contact
                    </a>
                    <a href="/login" className="bg-yellow-400 text-[#1e3a8a] px-4 py-1 rounded font-medium">
                        Login
                    </a>
                </nav>
            </div>
        </header>

    )
}

export default navbar