
document.addEventListener('DOMContentLoaded', function () {
    const securityDialog = document.getElementById('security-dialog');
    const submitKeyButton = document.getElementById('submit-key');
    const cancelKeyButton = document.getElementById('cancel-key');
    const securityKeyInput = document.getElementById('security-key');
    const container = document.getElementById('container');
  
    const securityKey = 'hungdev6868'; 
  
    securityDialog.style.display = 'flex';
  
    submitKeyButton.addEventListener('click', function () {
      if (securityKeyInput.value === securityKey) {
        securityDialog.style.display = 'none';
        container.style.display = 'flex'; 
      } else {
        alert('Mã bảo mật không đúng. Vui lòng thử lại.');
      }
    });
  
    cancelKeyButton.addEventListener('click', function () {
      window.close(); // Đóng extension
    });
  });
  