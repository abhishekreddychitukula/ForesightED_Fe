const { id } = useParams()

useEffect(() => {
  api.get(`/signals/${id}`).then(res => setSignal(res.data))
}, [id])