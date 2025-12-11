// Covize App - X (Twitter) Posting Functionality
class CovizeApp {
    constructor() {
        this.postContent = document.getElementById('postContent');
        this.charCount = document.getElementById('charCount');
        this.postBtn = document.getElementById('postToX');
        this.clearBtn = document.getElementById('clearBtn');
        this.statusDiv = document.getElementById('status');
        
        this.maxChars = 280;
        this.init();
    }

    init() {
        // Event listeners
        this.postContent.addEventListener('input', () => this.updateCharCount());
        this.postContent.addEventListener('keydown', (e) => this.handleKeydown(e));
        this.postBtn.addEventListener('click', () => this.postToX());
        this.clearBtn.addEventListener('click', () => this.clearContent());

        // Initial state
        this.updateCharCount();
        this.postContent.focus();
    }

    updateCharCount() {
        const currentLength = this.postContent.value.length;
        this.charCount.textContent = currentLength;
        
        // Update character count styling
        const charCountElement = this.charCount.parentElement;
        charCountElement.classList.remove('warning', 'danger');
        
        if (currentLength > 260) {
            charCountElement.classList.add('danger');
        } else if (currentLength > 240) {
            charCountElement.classList.add('warning');
        }

        // Enable/disable post button
        this.postBtn.disabled = currentLength === 0 || currentLength > this.maxChars;
    }

    handleKeydown(e) {
        // Allow Ctrl+Enter or Cmd+Enter to post
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            if (!this.postBtn.disabled) {
                this.postToX();
            }
        }
    }

    postToX() {
        const content = this.postContent.value.trim();
        
        if (!content) {
            this.showStatus('Please enter some content to post.', 'error');
            return;
        }

        if (content.length > this.maxChars) {
            this.showStatus(`Post is too long. Maximum ${this.maxChars} characters allowed.`, 'error');
            return;
        }

        // Show loading state
        this.setLoadingState(true);
        this.showStatus('Opening X (Twitter) to post your content...', 'info');

        // Use Twitter Web Intent for posting
        // This opens Twitter in a new window with the content pre-filled
        const twitterUrl = this.buildTwitterUrl(content);
        
        try {
            // Open Twitter in a new window
            const popup = window.open(
                twitterUrl,
                'twitter-post',
                'width=600,height=400,scrollbars=yes,resizable=yes'
            );

            // Check if popup was blocked
            if (!popup || popup.closed || typeof popup.closed === 'undefined') {
                throw new Error('Popup blocked');
            }

            // Monitor popup for completion
            this.monitorPopup(popup);
            
        } catch (error) {
            console.error('Error opening Twitter:', error);
            this.showStatus('Unable to open Twitter. Please check your popup blocker settings.', 'error');
            this.setLoadingState(false);
        }
    }

    buildTwitterUrl(text) {
        const baseUrl = 'https://twitter.com/intent/tweet';
        const params = new URLSearchParams({
            text: text,
            via: 'CovizeApp', // Optional: add your app name
            hashtags: 'CovizeApp' // Optional: add relevant hashtags
        });
        
        return `${baseUrl}?${params.toString()}`;
    }

    monitorPopup(popup) {
        const checkClosed = setInterval(() => {
            if (popup.closed) {
                clearInterval(checkClosed);
                this.setLoadingState(false);
                this.showStatus('Post window closed. If you completed the post, great! 🎉', 'success');
                
                // Optionally clear the content after posting
                setTimeout(() => {
                    if (confirm('Would you like to clear the content for your next post?')) {
                        this.clearContent();
                    }
                }, 2000);
            }
        }, 1000);

        // Auto-close monitoring after 5 minutes
        setTimeout(() => {
            clearInterval(checkClosed);
            if (!popup.closed) {
                this.setLoadingState(false);
                this.showStatus('Post window is still open. Complete your post when ready.', 'info');
            }
        }, 300000); // 5 minutes
    }

    clearContent() {
        this.postContent.value = '';
        this.updateCharCount();
        this.hideStatus();
        this.postContent.focus();
    }

    setLoadingState(loading) {
        if (loading) {
            this.postBtn.classList.add('loading');
            this.postBtn.disabled = true;
            this.postBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Opening X...';
        } else {
            this.postBtn.classList.remove('loading');
            this.postBtn.innerHTML = '<i class="fab fa-x-twitter"></i> Post to X';
            this.updateCharCount(); // This will re-enable the button if content is valid
        }
    }

    showStatus(message, type = 'info') {
        this.statusDiv.className = `status-message ${type}`;
        this.statusDiv.textContent = message;
        this.statusDiv.style.display = 'block';

        // Auto-hide success and info messages after 5 seconds
        if (type === 'success' || type === 'info') {
            setTimeout(() => {
                this.hideStatus();
            }, 5000);
        }
    }

    hideStatus() {
        this.statusDiv.style.display = 'none';
        this.statusDiv.className = 'status-message';
    }

    // Advanced features for future implementation
    async postWithAPI(content) {
        // This method would be used for direct API posting
        // Requires OAuth authentication and backend server
        // Currently using Web Intent method for simplicity
        
        try {
            const response = await fetch('/api/post-to-twitter', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ content })
            });

            if (!response.ok) {
                throw new Error('Failed to post to Twitter');
            }

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('API posting error:', error);
            throw error;
        }
    }

    // Utility methods
    formatContent(content) {
        // Add any content formatting logic here
        return content.trim();
    }

    validateContent(content) {
        if (!content || content.trim().length === 0) {
            return { valid: false, message: 'Content cannot be empty' };
        }

        if (content.length > this.maxChars) {
            return { valid: false, message: `Content exceeds ${this.maxChars} character limit` };
        }

        return { valid: true };
    }

    // Analytics and tracking (optional)
    trackEvent(eventName, data = {}) {
        // Add analytics tracking here if needed
        console.log(`Event: ${eventName}`, data);
    }
}

// Enhanced features
class CovizeEnhanced extends CovizeApp {
    constructor() {
        super();
        this.initEnhancedFeatures();
    }

    initEnhancedFeatures() {
        // Add thread support
        this.addThreadSupport();
        
        // Add draft saving
        this.addDraftSaving();
        
        // Add keyboard shortcuts info
        this.addKeyboardShortcuts();
    }

    addThreadSupport() {
        // Future feature: Support for Twitter threads
        // This would allow users to create multi-part posts
    }

    addDraftSaving() {
        // Auto-save drafts to localStorage
        this.postContent.addEventListener('input', () => {
            localStorage.setItem('covize-draft', this.postContent.value);
        });

        // Load draft on page load
        const draft = localStorage.getItem('covize-draft');
        if (draft && draft.trim()) {
            this.postContent.value = draft;
            this.updateCharCount();
        }
    }

    addKeyboardShortcuts() {
        // Add visual indicator for keyboard shortcuts
        const shortcutInfo = document.createElement('div');
        shortcutInfo.className = 'keyboard-shortcuts';
        shortcutInfo.innerHTML = `
            <small>
                <i class="fas fa-keyboard"></i>
                Tip: Press Ctrl+Enter (Cmd+Enter on Mac) to post quickly
            </small>
        `;
        shortcutInfo.style.cssText = `
            text-align: center;
            margin-top: 10px;
            color: #657786;
            font-size: 12px;
        `;
        
        document.querySelector('.post-form').appendChild(shortcutInfo);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Use enhanced version for better features
    window.covizeApp = new CovizeEnhanced();
    
    // Add some helpful console messages for developers
    console.log('🚀 Covize App initialized successfully!');
    console.log('💡 Tip: Use Ctrl+Enter (Cmd+Enter on Mac) to post quickly');
    console.log('📝 Your drafts are automatically saved locally');
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CovizeApp, CovizeEnhanced };
}
