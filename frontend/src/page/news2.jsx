import React from 'react'
import Studentsnavbar from '../components/studentsnavbar'
import Footer from '../components/footer'

function news() {
    return (
        <div className="flex flex-col min-h-screen">

            <Studentsnavbar />

            <div className="bg-yellow-400 py-2">
                <div className="container mx-auto px-4">
                    <nav className="text-right space-x-8">
                        <a href="/internship" className="hover:underline font-medium">
                            Internship
                        </a>
                        <a href="/post_assessment" className="hover:underline font-medium">
                            Assessment
                        </a>
                        <a href="/partners2" className="hover:underline font-medium">
                            Industry Partners
                        </a>
                    </nav>
                </div>
            </div>

            <div>
                <p>Soon to be Updated.</p>

            </div>


            <Footer />

        </div>
    )
}

export default news