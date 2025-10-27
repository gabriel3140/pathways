import React from 'react'
import Studentsnavbar from '../components/studentsnavbar'
import Footer from '../components/footer'

function About() {
  return (
        <div className="flex flex-col min-h-screen">

        <Studentsnavbar/>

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

        {/* Header */}
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold">About</h1>
          <div className="mt-4 border-t border-b border-yellow-400 py-4">
            <p className="text-sm">
              Explore the milestones that shaped our legacy and understand the values that inspire our commitment to
              excellence. Read, and share the journey of knowledge and excellence.
            </p>
          </div>
        </div>

        <div className='bg-white p-2 m-5 md:m-20 border border-black rounded-lg drop-shadow-xl'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
            
            
            {/* Mission */}
            
            <div className='p-5'>
              <h1 className='text-indigo-900 uppercase text-2xl md:text-3xl'>Mission</h1>
            </div>
            
            <div className='p-5 text-lg text-justify'>
              <p>Guided by the core values and characterized by our cultural heritage of Dynamic Filipinism, National University is committed to providing relevant, innovative, and accessible quality education and other development programs.    <br/><br/>
                We are committed to our:
                <br/><br/>
                <span className='font-semibold'>STUDENTS</span>,by molding them into life-long learners, ethical and spiritual citizens, and self-directed agents of change.
                <br/><br/>
                <span className='font-semibold'>FACULTY and EMPLOYEES</span>, by enhancing their competencies, stimulating their passions, cultivating their commitment, and providing a just and fulfilling work environment.
                <br/><br/>
                <span className='font-semibold'>ALUMNI</span>, by strengthening their sense of pride through engagement, loyalty, and love for their alma mater.
                <br/><br/>
                <span className='font-semibold'>INDUSTRY PARTNERS and EMPLOYERS</span>, through active collaborations, providing them Nationalians who will contribute to their growth and development.
                <br/><br/>
                <span className='font-semibold'>COMMUNITY</span>, by contributing to the improvement of the life conditions and well-being of its members.
              </p>
            </div>

            <hr className='border border-black col-span-1 md:col-span-2' />
            
            {/* Vision */}
            <div className='p-5'>
              <h1 className='text-indigo-900 uppercase text-2xl md:text-3xl'>Vision</h1>
            </div>
            <div className='p-5 text-lg text-justify'>
              <p>We are National University, a dynamic private institution committed to nation-building, recognized internationally in education and research.</p>
            </div>
            <hr className='border border-black col-span-1 md:col-span-2' />
            
            {/* Dynamic Filipinism */}
            <div className='p-5'>
              <h1 className='text-indigo-900 uppercase text-2xl md:text-3xl'>Dynamic Filipinism</h1>
            </div>
            <div className='p-5 text-lg text-justify'>
              <p>Dynamic Filipinism refers to internalizing all that is best in the Filipino, with time-honored values and deep spirituality stamped upon our education for Philippine citizenship that is compatible with global progress, kinship, and universal culture guided by intense nationalism, democracy, and evolving internationalism.</p>
            </div>
            
            <hr className='border border-black col-span-1 md:col-span-2' />
            
            <div className='p-5'>
              <h1 className='text-indigo-900 uppercase text-2xl md:text-3xl'>Core Values</h1>
            </div>
            <div className='p-5 text-lg text-justify'>
              <p>
                <strong>INTEGRITY</strong><br/>
                This is a reflection of who and what we are as individuals. We are honest, we are fair, we are just, and we will do right by anybody at all times.
                <br/><br/>
                <strong>COMPASSION</strong><br/>
                This shows how much we value people. We can feel what they feel and we can treat each one with care and understanding regardless of any situation.
                <br/><br/>
                <strong>INNOVATION</strong><br/>
                We continuously introduce creative change in something established not for the sake of change itself, but with the purpose of constantly improving and being responsive to the times.
                <br/><br/>
                <strong>RESILIENCE</strong><br/>
                An evidence of the strength of our character. We are not easily discouraged by trials and tribulations, but we know how to roll with the punches and spring back into action.
                <br/><br/>
                <strong>PATRIOTISM</strong><br/>
                Nationalism is rightfully at the center of our institution and community. We display undying and devoted love for our country and everything that it stands for.
              </p>
            </div>
            
            <hr className='border border-black col-span-1 md:col-span-2' />
            
            <div className='p-5'>
              <h1 className='text-indigo-900 uppercase text-2xl md:text-3xl'>Quantity Policy</h1>
            </div>
            
            <div className='p-5 text-lg text-justify'>
              <p>Guided by the philosophy of Dynamic Filipinism, the National University has developed leaders since its establishment in 1900. It upholds high standards of educational services for the holistic development of lifelong learners.<br/>
              The President and CEO, with the management team, shall formulate the quality policy of the National University. The quality policy supports the vision, mission, and the objectives of the University.<br/>
              The management, faculty, and staff commit to continuously improve the efficiency of operational and management processes to meet ISO 21001:2018 Management Systems for Educational Organizations (EOMS) standard and other applicable statutory, regulatory, and institutional requirements.</p>
            </div>
          </div>
        </div>

        <div className="bg-blue-900 text-white py-12">
          <div className="container mx-auto px-4">
            <h2 className="text-xl font-semibold text-yellow-400 mb-8 text-center">Objective and Activities</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div>
                <h3 className="font-semibold mb-3">Partnership Development</h3>
                <p className="text-xs opacity-80">
                  AILPO actively seeks to forge partnerships with local and international organizations, educational institutions, and community stakeholders. This includes signing Memorandum of Agreement (MOAs) that outline collaborative efforts in various fields such as education, technology, and community service.
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Student Opportunities</h3>
                <p className="text-xs opacity-80">
                  Through these partnerships, AILPO facilitates on-the-job training programs that provide college students with immersive, hands-on work experiences directly related to their academic disciplines. This practical training allows students to apply theoretical knowledge in real workplace settings, develop essential professional skills, and gain valuable insights into their chosen industries all while fulfilling academic requirements and preparing for future careers.
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Community Engagement</h3>
                <p className="text-xs opacity-80">
                  At National University Lipa, community engagement is at the heart of our mission. We actively collaborate with local organizations, government units, and underserved communities to create meaningful programs that address real-life challenges. Through outreach initiatives, service-learning, and sustainability efforts, our students and faculty extend learning beyond the classroom promoting social responsibility, empathy, and nation-building. We believe in making a lasting impact by nurturing a culture of volunteerism, inclusion, and shared growth.
                </p>
              </div>
            </div>

            <div className="mt-8 text-center">
              <p className="text-xs opacity-80 max-w-3xl mx-auto">
                Through these initiatives, AILPO plays a crucial role in bridging the gap between education and industry, ultimately contributing to the development of a skilled workforce ready to meet the challenges of the modern job market.
              </p>
            </div>
          </div>
        </div>

        

            <Footer/>
    </div>
    )
}

export default About;