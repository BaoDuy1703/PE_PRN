import { useState, useEffect } from 'react'
import { Input, TextArea } from './Kit'

export default function PostForm({ t, initial, onSubmit }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState('')

  useEffect(() => {
    if (initial) {
      setName(initial.name || '')
      setDescription(initial.description || '')
      setImage(initial.image || '')
    } else {
      setName('')
      setDescription('')
      setImage('')
    }
  }, [initial])

  function handleSubmit(e) {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedDescription = description.trim()
    setName(trimmedName)
    setDescription(trimmedDescription)
    if (!trimmedName || !trimmedDescription) {
      return
    }
    onSubmit({
      name: trimmedName,
      description: trimmedDescription,
      image: image.trim() || null,
    })
  }

  return (
<form 
  className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg space-y-6 max-w-2xl mx-auto" 
  onSubmit={handleSubmit}
>
  {/* Tiêu đề Form */}
  <div className="text-center">
    <p className="text-gray-500 mt-1">Vui lòng điền thông tin chi tiết dưới đây.</p>
  </div>

  {/* Tên bài viết */}
  <div>
    <label htmlFor="postName" className="block text-sm font-medium text-gray-600 mb-1">
      {t('name')}
    </label>
    <Input
      id="postName"
      value={name}
      onChange={e => setName(e.target.value)}
      placeholder={t('namePlaceholder')}
      required
      maxLength={100}
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
    />
  </div>

  {/* Link hình ảnh */}
  <div>
    <label htmlFor="postImage" className="block text-sm font-medium text-gray-600 mb-1">
      {t('image')}
    </label>
    <Input
      id="postImage"
      value={image}
      onChange={e => setImage(e.target.value)}
      placeholder="https://example.com/image.png"
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
    />
  </div>

  {/* Mô tả */}
  <div>
    <label htmlFor="postDescription" className="block text-sm font-medium text-gray-600 mb-1">
      {t('description')}
    </label>
    <TextArea
      id="postDescription"
      value={description}
      onChange={e => setDescription(e.target.value)}
      placeholder={t('descriptionPlaceholder') ?? 'Mô tả chi tiết về bài viết...'}
      required
      maxLength={500}
      rows={4} // Thêm số dòng mặc định
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 resize-none"
    />
  </div>

  {/* Nút Lưu */}
  <button 
    type="submit"
    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-3 transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-blue-300 shadow-md hover:shadow-lg"
  >
    {t('save')}
  </button>
</form>
  )
}
