import React, { FC } from 'react';
import { useAuth } from '../src/utils/auth-utilities';
import { useKaziProfile } from '../src/utils/data-utilities';
import { useConfirmConnection } from '../src/utils/function-utilities'; // <-- IMPORTED
import MessageBox from '../src/components/MessageBox';

const Dashboard: FC = () => {
    const { user, appId, handleSignOut, message, setMessage } = useAuth();
    const { profile, isLoading: isProfileLoading } = useKaziProfile();
    // Hook for the Cloud Function call
    const { result: functionResult, isLoading: isFunctionLoading, error: functionError, callFunction } = useConfirmConnection(); 

    // Function to dismiss the message box
    const dismissMessage = () => {
        setMessage({ text: '', type: 'info', title: '' });
    };

    const getDisplayName = () => {
        if (profile) {
            return profile.role === 'customer' ? (profile.displayName || profile.email) : (profile.shopName || profile.email);
        }
        return user?.email || 'Anonymous User';
    };
    
    // Helper to render the profile block content
    const renderProfileBlock = () => {
        if (isProfileLoading) {
            return (
                <div className="flex items-center space-x-2 text-indigo-600">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Loading profile...</span>
                </div>
            );
        }

        if (!profile) {
            return (
                <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
                    Profile not found in Firestore. Please ensure you registered via the customer or seller form.
                </div>
            );
        }

        return (
            <ul className="text-sm space-y-2">
                <li className="flex justify-between items-center">
                    <span className="font-medium text-gray-500">Account Type:</span>
                    <span className={`font-bold uppercase px-2 py-0.5 rounded-full text-xs ${profile.role === 'seller' ? 'bg-purple-100 text-purple-800' : 'bg-indigo-100 text-indigo-800'}`}>
                        {profile.role}
                    </span>
                </li>
                {profile.displayName && (
                    <li className="flex justify-between">
                        <span className="font-medium text-gray-500">Name:</span>
                        <span className="truncate max-w-[60%] text-right text-gray-900">{profile.displayName}</span>
                    </li>
                )}
                {profile.shopName && (
                    <li className="flex justify-between">
                        <span className="font-medium text-gray-500">Shop Name:</span>
                        <span className="truncate max-w-[60%] text-right text-gray-900">{profile.shopName}</span>
                    </li>
                )}
                {profile.role === 'seller' && (
                    <li className="flex justify-between">
                        <span className="font-medium text-gray-500">Verification Status:</span>
                        <span className={`font-bold ${profile.isVerified ? 'text-green-600' : 'text-orange-600'}`}>
                            {profile.isVerified ? 'Verified' : 'Pending Review'}
                        </span>
                    </li>
                )}
                <li className="flex justify-between">
                    <span className="font-medium text-gray-500">Registered On:</span>
                    <span className="text-right text-gray-900">{new Date(profile.createdAt).toLocaleDateString()}</span>
                </li>
            </ul>
        );
    };

    // Helper to render the function result block
    const renderFunctionResult = () => {
        if (isFunctionLoading) {
            return (
                <div className="flex items-center justify-center space-x-2 text-indigo-600 h-24">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Calling Backend Function...</span>
                </div>
            );
        }

        if (functionError) {
            return (
                 <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
                    <h4 className="font-bold mb-1">Function Error</h4>
                    <p className="text-sm">{functionError}</p>
                </div>
            );
        }

        if (functionResult) {
            return (
                <div className="p-4 bg-green-50 text-green-700 rounded-lg border border-green-200 space-y-2">
                    <h4 className="font-bold">Backend Response:</h4>
                    <p className="text-sm italic">"{functionResult.backendMessage}"</p>
                    <ul className="text-xs space-y-1 mt-2 border-t pt-2 border-green-200">
                        <li className="flex justify-between">
                            <span className="font-medium">User Role Checked By Backend:</span>
                            <span className="font-bold uppercase text-right">{functionResult.userRole}</span>
                        </li>
                        <li className="flex justify-between">
                            <span className="font-medium">UID Received:</span>
                            <span className="truncate max-w-[60%] text-right">{functionResult.uid}</span>
                        </li>
                        <li className="flex justify-between">
                            <span className="font-medium">Timestamp (Backend):</span>
                            <span className="text-right">{new Date(functionResult.timestamp).toLocaleTimeString()}</span>
                        </li>
                    </ul>
                </div>
            );
        }

        return (
            <div className="p-4 bg-gray-50 text-gray-700 rounded-lg border border-gray-200">
                Click the button above to test the connection to your deployed Firebase Cloud Function.
            </div>
        );
    };


    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-8 font-sans">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-10">
                
                <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 mb-6">
                    <h1 className="text-3xl font-extrabold text-indigo-700">Welcome, {getDisplayName().split(' ')[0]}!</h1>
                    <button
                        onClick={handleSignOut}
                        className="mt-3 sm:mt-0 px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
                    >
                        Sign Out
                    </button>
                </header>

                <MessageBox msg={message} onClose={dismissMessage} />

                <div className="space-y-6">
                    {/* Database Section */}
                    <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
                        <h2 className="text-lg font-semibold text-indigo-800 mb-2">My Profile (Firestore Data)</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-md">
                            <h3 className="text-md font-bold text-gray-700 mb-3">User Details (Firestore)</h3>
                            {renderProfileBlock()}
                        </div>
                        <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-md">
                            <h3 className="text-md font-bold text-gray-700 mb-3">Authentication Info (Firebase Auth)</h3>
                            <ul className="text-sm space-y-2">
                                <li className="flex justify-between">
                                    <span className="font-medium text-gray-500">Email:</span>
                                    <span className="truncate max-w-[60%] text-right text-gray-900">{user?.email || 'N/A'}</span>
                                </li>
                                <li className="flex justify-between items-center">
                                    <span className="font-medium text-gray-500">User ID (UID):</span>
                                    <span className="text-xs text-right break-all font-mono bg-gray-100 p-1 rounded max-w-[60%]">{user?.uid || 'N/A'}</span>
                                </li>
                                <li className="flex justify-between">
                                    <span className="font-medium text-gray-500">App ID:</span>
                                    <span className="text-xs text-right break-all font-mono bg-gray-100 p-1 rounded max-w-[60%]">{appId}</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Backend Connection Section */}
                     <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl mt-8">
                        <h2 className="text-lg font-semibold text-purple-800 mb-2">Backend Connection (Cloud Functions)</h2>
                    </div>

                    <div className="flex justify-center mb-4">
                        <button
                            onClick={callFunction}
                            disabled={isFunctionLoading}
                            className={`px-6 py-3 rounded-xl shadow-lg font-semibold text-white transition-all duration-300 ${
                                isFunctionLoading
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-purple-600 hover:bg-purple-700 active:bg-purple-800'
                            }`}
                        >
                            {isFunctionLoading ? 'Calling Backend...' : 'Test Cloud Function Connection'}
                        </button>
                    </div>

                    <div className="p-4 bg-white border border-gray-200 rounded-xl shadow-md">
                        <h3 className="text-md font-bold text-gray-700 mb-3">Function Call Status</h3>
                        {renderFunctionResult()}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;