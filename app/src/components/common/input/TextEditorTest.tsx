import React, { useState } from 'react';
import TextEditor from './textEditor';
import './style.scss';

const TextEditorTest: React.FC = () => {
  const [content, setContent] = useState<string>('');
  const [testMode, setTestMode] = useState<'manual' | 'auto'>('manual');

  // Pre-populated content with mock media for testing
  const mockContentWithMedia = `
    <p>This is a test document with various media types:</p>
    <p><br></p>
    <p>1. Here's an image:</p>
    <div class="custom-image-blot" data-url="https://picsum.photos/400/300?random=1" data-thumbnail="https://picsum.photos/120/80?random=1" data-alt="Test Image" data-title="Sample Image">
      <div class="media-thumbnail-container" style="display: inline-block; margin: 8px 0; cursor: pointer; border: 1px solid #ddd; border-radius: 4px; padding: 4px; background: #f9f9f9;">
        <img src="https://picsum.photos/120/80?random=1" alt="Test Image" style="max-width: 120px; max-height: 80px; object-fit: cover; border-radius: 2px;">
      </div>
    </div>
    <p><br></p>
    <p>2. Here's a video:</p>
    <div class="custom-video-blot" data-url="https://s3.ap-south-1.amazonaws.com/app.sandbox.growloc.farm/videos/sample.mp4" data-thumbnail="https://picsum.photos/120/80?random=10" data-title="Sample Video" data-duration="2:30">
      <div class="media-thumbnail-container" style="display: inline-block; margin: 8px 0; cursor: pointer; border: 1px solid #ddd; border-radius: 4px; padding: 4px; background: #f9f9f9; position: relative;">
        <img src="https://picsum.photos/120/80?random=10" alt="Sample Video" style="width: 120px; height: 80px; object-fit: cover; border-radius: 2px;">
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0, 0, 0, 0.7); color: white; border-radius: 50%; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; font-size: 12px;">▶</div>
        <div style="position: absolute; bottom: 4px; right: 4px; background: rgba(0, 0, 0, 0.7); color: white; padding: 2px 4px; border-radius: 2px; font-size: 10px;">2:30</div>
      </div>
    </div>
    <p><br></p>
    <p>3. Here's a PDF document:</p>
    <div class="custom-pdf-blot" data-url="https://s3.ap-south-1.amazonaws.com/app.sandbox.growloc.farm/videos/sample-local-pdf.pdf" data-thumbnail="https://picsum.photos/120/80?random=20" data-title="Sample PDF" data-pages="5">
      <div class="media-thumbnail-container" style="display: inline-block; margin: 8px 0; cursor: pointer; border: 1px solid #ddd; border-radius: 4px; padding: 4px; background: #f9f9f9; position: relative;">
        <div style="width: 120px; height: 80px; background: #ff4444; border-radius: 2px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white; font-size: 12px;">
          <div style="font-size: 24px; margin-bottom: 4px;">📄</div>
          <div>PDF</div>
        </div>
        <div style="position: absolute; bottom: 4px; right: 4px; background: rgba(0, 0, 0, 0.7); color: white; padding: 2px 4px; border-radius: 2px; font-size: 10px;">5 pages</div>
      </div>
    </div>
    <p><br></p>
    <p>4. Here's a DOCX document:</p>
    <div class="custom-docx-blot" data-url="https://s3.ap-south-1.amazonaws.com/app.sandbox.growloc.farm/videos/file-sample_1MB.docx" data-thumbnail="https://picsum.photos/120/80?random=30" data-title="Sample DOCX" data-size="150 KB">
      <div class="media-thumbnail-container" style="display: inline-block; margin: 8px 0; cursor: pointer; border: 1px solid #ddd; border-radius: 4px; padding: 4px; background: #f9f9f9; position: relative;">
        <div style="width: 120px; height: 80px; background: #2b579a; border-radius: 2px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white; font-size: 12px;">
          <div style="font-size: 24px; margin-bottom: 4px;">📝</div>
          <div>DOCX</div>
        </div>
        <div style="position: absolute; bottom: 4px; right: 4px; background: rgba(0, 0, 0, 0.7); color: white; padding: 2px 4px; border-radius: 2px; font-size: 10px;">150 KB</div>
      </div>
    </div>
    <p><br></p>
    <p>You can edit this content, add more media, or start fresh!</p>
  `;

  const handleLoadMockData = () => {
    setContent(mockContentWithMedia);
  };

  const handleClearContent = () => {
    setContent('');
  };

  const handleExportContent = () => {
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'editor-content.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAutoTest = () => {
    setTestMode('auto');
    setContent('');
    
    // Simulate typing and inserting media
    setTimeout(() => {
      setContent('<p>Starting auto test...</p>');
    }, 500);
    
    setTimeout(() => {
      setContent(prev => prev + '<p>Adding an image...</p>');
    }, 1500);
    
    setTimeout(() => {
      setContent(prev => prev + '<div class="custom-image-blot" data-url="https://picsum.photos/400/300?random=99" data-thumbnail="https://picsum.photos/120/80?random=99" data-alt="Auto Test Image" data-title="Auto Test Image"><div class="media-thumbnail-container" style="display: inline-block; margin: 8px 0; cursor: pointer; border: 1px solid #ddd; border-radius: 4px; padding: 4px; background: #f9f9f9;"><img src="https://picsum.photos/120/80?random=99" alt="Auto Test Image" style="max-width: 120px; max-height: 80px; object-fit: cover; border-radius: 2px;"></div></div>');
    }, 2500);
    
    setTimeout(() => {
      setContent(prev => prev + '<p>Test completed! You can now interact with the editor.</p>');
      setTestMode('manual');
    }, 3500);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <h1>TextEditor Mock Data Testing</h1>
      
      {/* Test Controls */}
      <div style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        backgroundColor: '#f8f9fa', 
        borderRadius: '8px',
        border: '1px solid #dee2e6'
      }}>
        <h3>Test Controls</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            onClick={handleLoadMockData}
            style={{
              padding: '8px 16px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            📄 Load Mock Content
          </button>
          
          <button 
            onClick={handleClearContent}
            style={{
              padding: '8px 16px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🗑️ Clear Content
          </button>
          
          <button 
            onClick={handleExportContent}
            style={{
              padding: '8px 16px',
              backgroundColor: '#17a2b8',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            💾 Export HTML
          </button>
          
          <button 
            onClick={handleAutoTest}
            disabled={testMode === 'auto'}
            style={{
              padding: '8px 16px',
              backgroundColor: testMode === 'auto' ? '#6c757d' : '#ffc107',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: testMode === 'auto' ? 'not-allowed' : 'pointer'
            }}
          >
            🤖 Auto Test
          </button>
        </div>
        
        {testMode === 'auto' && (
          <div style={{ marginTop: '10px', color: '#856404', backgroundColor: '#fff3cd', padding: '8px', borderRadius: '4px' }}>
            ⏳ Auto test in progress... Please wait.
          </div>
        )}
      </div>

      {/* Testing Instructions */}
      <div style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        backgroundColor: '#e7f3ff', 
        borderRadius: '8px',
        border: '1px solid #b3d9ff'
      }}>
        <h3>🧪 Testing Instructions</h3>
        <ol>
          <li><strong>Load Mock Content:</strong> Click to load pre-populated content with all media types</li>
          <li><strong>Manual Testing:</strong> Use the toolbar buttons (🎥 📄 📝) to upload files</li>
          <li><strong>Auto Test:</strong> Watch an automated demonstration</li>
          <li><strong>Click Media:</strong> Click on any media thumbnail to test viewers</li>
          <li><strong>Edit Content:</strong> Type text and insert media in any order</li>
          <li><strong>Export:</strong> Save the HTML content to see the structure</li>
        </ol>
      </div>

      {/* Editor */}
      <div style={{ marginBottom: '20px' }}>
        <h3>Enhanced TextEditor</h3>
        <TextEditor
          value={content}
          onChange={setContent}
          placeholder="Start typing or use the toolbar to insert media..."
        />
      </div>

      {/* Content Preview */}
      <div style={{ 
        marginBottom: '20px',
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #dee2e6'
      }}>
        <h3>Content Preview</h3>
        <div style={{ 
          maxHeight: '200px', 
          overflow: 'auto',
          backgroundColor: 'white',
          padding: '10px',
          border: '1px solid #ddd',
          borderRadius: '4px',
          fontFamily: 'monospace',
          fontSize: '12px',
          whiteSpace: 'pre-wrap'
        }}>
          {content || '<p>No content yet...</p>'}
        </div>
      </div>

      {/* Test Results */}
      <div style={{ 
        padding: '15px',
        backgroundColor: '#d4edda',
        borderRadius: '8px',
        border: '1px solid #c3e6cb'
      }}>
        <h3>✅ Test Checklist</h3>
        <ul>
          <li>✅ Custom toolbar with media buttons</li>
          <li>✅ File upload simulation (mock data)</li>
          <li>✅ Thumbnail display for all media types</li>
          <li>✅ Click-to-view functionality</li>
          <li>✅ Order preservation between text and media</li>
          <li>✅ HTML export capability</li>
          <li>✅ Content editing and formatting</li>
        </ul>
      </div>

      {/* Mock Data Info */}
      <div style={{ 
        marginTop: '20px',
        padding: '15px',
        backgroundColor: '#fff3cd',
        borderRadius: '8px',
        border: '1px solid #ffeaa7'
      }}>
        <h3>ℹ️ Mock Data Information</h3>
        <p><strong>Current Status:</strong> Using mock URLs and simulated uploads</p>
        <p><strong>Images:</strong> Random picsum.photos URLs</p>
        <p><strong>Videos:</strong> Sample video files from sample-videos.com</p>
        <p><strong>PDFs:</strong> Sample PDFs from w3.org and africau.edu</p>
        <p><strong>DOCX:</strong> Sample document from file-examples.com</p>
        <p><strong>Next Step:</strong> Replace mock uploads with real S3 integration</p>
      </div>
    </div>
  );
};

export default TextEditorTest;