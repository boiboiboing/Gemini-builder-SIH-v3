// This file simulates the Supabase client initialization.
// In a real project, you would import createClient from '@supabase/supabase-js'
// and use your actual Supabase URL and anon key.

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://mock.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'mock-anon-key';

// This is a simplified mock of the Supabase client for demonstration purposes.
// It doesn't perform real network requests but provides the expected structure.
class MockSupabaseClient {
    auth = {
        signInWithOtp: async (options: { phone: string }) => {
            console.log(`Simulating OTP sign-in for ${options.phone}`);
            return { data: {}, error: null };
        },
        signInWithPassword: async (options: { email: string }) => {
             console.log(`Simulating password sign-in for ${options.email}`);
             return { data: {}, error: null };
        },
        signOut: async () => {
            console.log('Simulating sign-out');
            return { error: null };
        },
        onAuthStateChange: (callback: (event: string, session: any) => void) => {
            console.log('Attaching auth state change listener');
            // In a real app, this would be handled by the Supabase library.
            // We'll manage this manually in our mock AuthContext.
            return {
                data: { subscription: { unsubscribe: () => {} } },
            };
        },
    };

    // We will not implement the full query builder here.
    // The logic will be handled in our mock api.ts service.
    from(tableName: string) {
        console.log(`Querying from table: ${tableName}`);
        return {
            select: () => ({}),
            insert: () => ({}),
            update: () => ({}),
            delete: () => ({}),
        };
    }
    
    storage = {
        from: (bucketName: string) => ({
            upload: async (path: string, file: File) => {
                 console.log(`Simulating upload of ${file.name} to ${bucketName}/${path}`);
                 const publicURL = URL.createObjectURL(file); // Create a temporary local URL
                 return { data: { publicUrl: publicURL }, error: null };
            },
            getPublicUrl: (path: string) => {
                console.log(`Getting public URL for ${path}`);
                // This is a simplified mock. The real URL comes from the upload response.
                return { data: { publicUrl: `https://mock.supabase.co/storage/v1/object/public/${path}` } };
            }
        })
    }
    
    channel(channelName: string) {
        // Mock channel for real-time subscriptions
        return {
            on: (event: any, filter: any, callback: any) => ({
                subscribe: (statusCallback?: (status: string) => void) => {
                     console.log(`Subscribed to channel ${channelName}`);
                     if(statusCallback) statusCallback('SUBSCRIBED');
                     return {
                        unsubscribe: () => console.log(`Unsubscribed from ${channelName}`)
                     }
                }
            })
        }
    }
}

export const supabase = new MockSupabaseClient();
