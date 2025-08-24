// objectRecognition.js
Page({
  data: {
    tempFilePath: '',
    recognitionResult: '',
    isRecognizing: false
  },

  // 打开相机拍摄
  takePhoto() {
    const that = this;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'],
      camera: 'back',
      success(res) {
        that.setData({
          tempFilePath: res.tempFiles[0].tempFilePath,
          recognitionResult: ''
        });
      },
      fail(err) {
        console.error('打开相机失败', err);
        wx.showToast({
          title: '打开相机失败',
          icon: 'none'
        });
      }
    });
  },

  // 从相册选择图片
  chooseImage() {
    const that = this;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album'],
      success(res) {
        that.setData({
          tempFilePath: res.tempFiles[0].tempFilePath,
          recognitionResult: ''
        });
      },
      fail(err) {
        console.error('选择图片失败', err);
        wx.showToast({
          title: '选择图片失败',
          icon: 'none'
        });
      }
    });
  },

  // 识别物体
  recognizeObject() {
    const that = this;
    const { tempFilePath } = this.data;

    if (!tempFilePath) {
      wx.showToast({
        title: '请先拍摄或选择图片',
        icon: 'none'
      });
      return;
    }

    this.setData({
      isRecognizing: true,
      recognitionResult: '正在识别中...'
    });

    // 上传图片到云存储
    wx.cloud.uploadFile({
      cloudPath: `object_recognition/${Date.now()}_${Math.random().toString(36).substring(2)}.jpg`,
      filePath: tempFilePath,
      success: res => {
        // 调用云函数进行物体识别
        wx.cloud.callFunction({
          name: 'objectRecognition',
          data: {
            fileID: res.fileID
          },
          success: result => {
            that.setData({
              recognitionResult: result.result.description || '识别失败，请重试',
              isRecognizing: false
            });
          },
          fail: err => {
            console.error('调用云函数失败', err);
            that.setData({
              recognitionResult: '识别失败，请重试',
              isRecognizing: false
            });
            wx.showToast({
              title: '识别失败',
              icon: 'none'
            });
          }
        });
      },
      fail: err => {
        console.error('上传图片失败', err);
        that.setData({
          recognitionResult: '上传图片失败，请重试',
          isRecognizing: false
        });
        wx.showToast({
          title: '上传图片失败',
          icon: 'none'
        });
      }
    });
  },

  // 清除图片和识别结果
  clearImage() {
    this.setData({
      tempFilePath: '',
      recognitionResult: ''
    });
  }
});