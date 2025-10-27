import React from 'react'
import Logo from '../assets/NU_shield.svg.png'

function footer() {
    return (
        <footer className="bg-[#1e3a8a] text-white py-6 mt-8">
            <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
                <div className="flex items-center mb-4 md:mb-0">
                    <img
                        src={Logo}
                        alt="NU Logo"
                        width={40}
                        height={40}
                        className="rounded-full mr-2"
                    />
                    <span className="text-sm">© 2025 National University Lipa. All rights reserved.</span>
                </div>
                <div className="text-sm">
                    <p>SM City, Ayala Highway, Lipa City, Philippines, 4217</p>
                </div>
            </div>
        </footer>
    )
}

export default footer