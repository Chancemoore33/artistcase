'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import Logo from '@/components/Logo'

export default function AgePolicyPage() {
  const router = useRouter()

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 overflow-y-auto" style={{ height: '100dvh', paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}>
      {/* Navigation */}
      <nav className="bg-purple-900 bg-opacity-90 backdrop-blur-md border-b border-purple-700">
        <div className="w-full mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 " onClick={() => router.push('/')}>
              <Logo size={32} />
              <span className="text-white text-xl font-bold">Artistcase</span>
            </div>
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 bg-white bg-opacity-10 active:bg-opacity-20 text-white rounded-lg font-medium transition-colors"
            >
              Back to App
            </button>
          </div>
        </div>
      </nav>

      <div className="w-full mx-auto px-4 py-8 pb-20" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))' }}>
        <div className="bg-purple-900 bg-opacity-50 backdrop-blur-md rounded-lg border border-purple-700 p-8">
          <h1 className="text-4xl font-bold text-white mb-8">Age Policy & Terms of Service</h1>
          <p className="text-gray-300 mb-6">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="space-y-8 text-gray-300">
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">1. Age Requirements</h2>
              <div className="space-y-4">
                <div className="p-4 bg-purple-800 bg-opacity-50 rounded-lg border-l-4 border-purple-500">
                  <h3 className="text-xl font-semibold text-white mb-2">Minimum Age: 13 Years Old</h3>
                  <p className="leading-relaxed">
                    Artistcase is designed for users who are 13 years of age or older. By creating an account or using our service, you represent and warrant that you are at least 13 years old.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Users Under 18</h3>
                  <p className="leading-relaxed mb-2">
                    If you are between 13 and 17 years old (a "Minor"), you must have your parent's or legal guardian's permission to use Artistcase. By using our service, you represent that:
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>You have obtained your parent's or guardian's permission</li>
                    <li>Your parent or guardian has reviewed and agreed to these Terms</li>
                    <li>Your parent or guardian will supervise your use of the service</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Users Under 13</h3>
                  <p className="leading-relaxed">
                    Artistcase does not knowingly collect personal information from children under 13. If we discover that we have collected information from a child under 13, we will immediately delete that information and terminate the account. If you are a parent or guardian and believe your child under 13 has provided us with information, please contact us immediately.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">2. Account Registration</h2>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>You must provide accurate and complete information when creating an account</li>
                <li>You are responsible for maintaining the security of your account</li>
                <li>You must not share your account credentials with others</li>
                <li>You are responsible for all activities that occur under your account</li>
                <li>You must notify us immediately of any unauthorized use of your account</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">3. Acceptable Use</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">You Agree NOT to:</h3>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Post content that is illegal, harmful, or violates others' rights</li>
                    <li>Harass, bully, or threaten other users</li>
                    <li>Post explicit, violent, or inappropriate content</li>
                    <li>Impersonate others or provide false information</li>
                    <li>Spam, scam, or engage in fraudulent activities</li>
                    <li>Violate intellectual property rights</li>
                    <li>Interfere with or disrupt the service</li>
                    <li>Use automated systems to access the service</li>
                    <li>Collect or harvest user information</li>
                    <li>Post content that promotes self-harm or dangerous activities</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">4. Content Ownership and License</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Your Content</h3>
                  <p className="leading-relaxed">
                    You retain ownership of content you post on Artistcase. By posting content, you grant Artistcase a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, adapt, publish, and display your content for the purpose of operating and promoting the service.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Content Removal</h3>
                  <p className="leading-relaxed">
                    We reserve the right to remove any content that violates these Terms or our Community Guidelines. We may also remove content at our discretion for any reason, including but not limited to content that is harmful, offensive, or inappropriate.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">5. Safety and Moderation</h2>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>We use automated systems and human moderators to review content</li>
                <li>Users can report inappropriate content or behavior</li>
                <li>We may suspend or terminate accounts that violate our policies</li>
                <li>We work to create a safe environment for all users</li>
                <li>If you encounter harmful content, please report it immediately</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">6. Privacy and Data Protection</h2>
              <p className="leading-relaxed">
                Your privacy is important to us. Please review our <button onClick={() => router.push('/privacy')} className="text-purple-300 active:text-purple-200 underline">Privacy Policy</button> to understand how we collect, use, and protect your information. For users under 18, we implement additional privacy protections in accordance with applicable laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">7. Account Termination</h2>
              <p className="leading-relaxed mb-4">
                We may suspend or terminate your account if you violate these Terms or engage in harmful behavior. You may also delete your account at any time through your account settings. Upon termination:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Your right to use the service will immediately cease</li>
                <li>We may delete your account and associated data</li>
                <li>Some content may remain visible if it has been shared or reposted by others</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">8. Parental Controls and Supervision</h2>
              <div className="p-4 bg-purple-800 bg-opacity-50 rounded-lg">
                <p className="leading-relaxed mb-4">
                  For parents and guardians of users under 18:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>We encourage you to supervise your child's use of Artistcase</li>
                  <li>Review privacy settings with your child</li>
                  <li>Discuss online safety and appropriate content</li>
                  <li>Use reporting features if you encounter concerning content</li>
                  <li>Contact us if you have concerns about your child's account</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">9. Limitation of Liability</h2>
              <p className="leading-relaxed">
                Artistcase is provided "as is" without warranties of any kind. We are not liable for any damages arising from your use of the service, including but not limited to content posted by other users, service interruptions, or data loss.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">10. Changes to Terms</h2>
              <p className="leading-relaxed">
                We may update these Terms from time to time. We will notify you of significant changes by posting the updated Terms on this page and updating the "Last updated" date. Your continued use of the service after changes constitutes acceptance of the new Terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">11. Contact Us</h2>
              <p className="leading-relaxed mb-4">
                If you have questions about this Age Policy or Terms of Service, please contact us:
              </p>
              <div className="mt-4 p-4 bg-purple-800 bg-opacity-50 rounded-lg">
                <p className="text-white font-semibold">Artistcase Support</p>
                <p className="text-gray-300">Email: support@artistcase.com</p>
                <p className="text-gray-300">For age verification: age-verification@artistcase.com</p>
                <p className="text-gray-300">Website: artistcase.com/support</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
