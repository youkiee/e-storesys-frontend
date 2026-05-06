import axios from 'axios'
import ElementUI from "element-ui";
import router from '../router'

const request = axios.create({
    baseURL: 'http://localhost:8888',
    //baseURL: 'http://backend:8888',
    timeout: 5000
})

// request 拦截器
// 可以自请求发送前对请求做一些处理
// 比如统一加token，对请求参数统一加密
request.interceptors.request.use(config => {
    config.headers['Content-Type'] = 'application/json;charset=utf-8';
    let user = JSON.parse(localStorage.getItem("user"))
    if(user){
         config.headers['token'] = user.token;  // 设置token
    }
    return config
}, error => {
    return Promise.reject(error)
});

// response 拦截器
// 可以在接口响应后统一处理结果
request.interceptors.response.use(
    response => {
        let res = response.data;
        // 如果是返回的文件
        if (response.config.responseType === 'blob') {
            return res
        }
        // 兼容服务端返回的字符串数据
        if (typeof res === 'string') {
            res = res ? JSON.parse(res) : res
        }
        // 发生错误，如token失效，则返回登录
        if(res.code === '402' || res.code === 402){
            ElementUI.MessageBox({
                title: '错误',
                message: res.msg || res.message
            }).then(() =>{
                router.push('/login')
            })
        }
        return res;
    },
    error => {
        console.error('API请求错误:', error);
        if (error.response) {
            // 请求已发送，服务器返回状态码
            console.error('状态码:', error.response.status);
            console.error('响应数据:', error.response.data);
            // 500错误不弹出提示，由页面组件处理
            if (error.response.status !== 500) {
                ElementUI.Message.error(`请求失败，状态码: ${error.response.status}`);
            }
        } else if (error.request) {
            // 请求已发送但没有收到响应
            console.error('请求已发送但无响应:', error.request);
            ElementUI.Message.error('请求超时或网络错误，请检查网络连接');
        } else {
            // 设置请求时发生错误
            console.error('请求设置错误:', error.message);
            ElementUI.Message.error('请求设置错误: ' + error.message);
        }
        return Promise.reject(error)
    }
)


export default request

